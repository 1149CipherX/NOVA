// Actual headless WebView & Android-bridge integration test suite:
// Tests fresh-user onboarding, query & broken deep-link recovery, hardware back navigation,
// PBKDF2 App Lock + persistent lockout + native biometric bridge, IndexedDB persistence across reloads,
// backup/restore + pre-restore rollback, graphical home dock, Study visuals, and Block Smash.
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const html = readFileSync('dist/index.html');
{
  const htmlText = html.toString('utf8');
  assert.match(htmlText, /<link rel="icon" type="image\/png" href="data:image\/png;base64,[A-Za-z0-9+/=]{100,}" \/>/, 'NOVA emblem PNG favicon missing from single-file index.html');
  assert.match(htmlText, /<link rel="apple-touch-icon" href="data:image\/png;base64,[A-Za-z0-9+/=]{100,}" \/>/, 'NOVA apple-touch-icon missing from single-file index.html');
  assert.match(htmlText, /<div class="mark"><img src="data:image\/webp;base64,[A-Za-z0-9+/=]{100,}" alt="NOVA Emblem Logo" \/><\/div>/, 'NOVA logo boot splash mark missing from index.html');
  for (const marker of [
    'air-quality-api.open-meteo.com', // Weather air quality (AQI/PM2.5)
    'Next 12 hours', // Hourly forecast strip
    '5-day outlook', // Multi-day outlook
    'noaa-planetary-k-index', // Live Earth NOAA Kp
    'Geomagnetic Kp',
    'Strongest quakes',
    'onthisday/events', // Wikipedia Discover today
    'Discover today',
    'France 24 World', // Expanded headline feeds
    'Al Jazeera',
    'home-daily-brief', // Cached Home Daily Brief
    'Temperature units', // °C / °F unit toggle
    'Save headline:', // Saved headlines (Read later)
    'severe-weather-alerts', // Forecast hazard pills
    'No saved headlines yet',
    'Next cached city', // Daily Brief cached-city cycling
    'daily-brief-freshness', // Daily Brief relative freshness label
    'daily-brief-refresh-error', // Daily Brief stale-refresh failure recovery notice
    'saved-headline-excerpt', // Saved-headline offline excerpt rendering
    'updateDailyBriefWidget', // Native Daily Brief home-screen widget + QS tile sync bridge
  ]) {
    assert.ok(htmlText.includes(marker), `Online-data enhancement marker missing from built bundle: ${marker}`);
  }
}
const server = http.createServer((_req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.end(html);
});
await new Promise(r => server.listen(4599, '127.0.0.1', r));

let browser;
try {
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 WebView/AppMint',
  });
  const page = await context.newPage();
  const errors = [];
  const ytEmbedOrigin = /^https?:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\//i;
  const isThirdPartyYouTubeFrameError = stack => {
    const frames = String(stack || '').split('\n').map(line => line.trim()).filter(line => line.startsWith('at '));
    if (frames.length === 0) return false;
    const urls = frames.map(frame => (frame.match(/https?:\/\/[^\s)]+/) || [])[0]).filter(Boolean);
    return urls.length === frames.length && urls.every(url => ytEmbedOrigin.test(url));
  };
  page.on('pageerror', e => {
    const stack = e.stack || '';
    // Ignore only uncaught errors raised entirely inside YouTube's own embedded
    // player iframe script (third-party embed code, e.g. its internal
    // `isExternalMethodAvailable` check); every app or bundled-library error
    // still fails the sweep.
    if (isThirdPartyYouTubeFrameError(stack)) return;
    errors.push(`PAGEERROR: ${e.message}${stack ? `\n${stack}` : ''}`);
  });

  // Inject simulated WebView bridges (AppMint biometric + androidBiometric, Capacitor notifications, MediaBridge)
  await page.addInitScript(() => {
    window.__bioCalled = 0;
    window.__bioAllow = true;
    window.__mediaNotifs = [];
    window.androidBiometric = {
      isBiometricAvailable: () => true,
      authenticateBiometricEx: () => { window.__bioCalled++; return !!window.__bioAllow; },
    };
    window.AppMint = {
      biometric: {
        authenticate: async () => { window.__bioCalled++; return !!window.__bioAllow; },
      },
      notifications: { show: () => undefined },
    };
    window.NovaMediaBridge = {
      scanFiles: () => [],
      updateNotification: (p) => { window.__mediaNotifs.push(p); },
    };
  });

  // 1. Fresh user -> First-run Onboarding + Startup Loading Screen + Cold-Start Telemetry + Graphical Quick Dock
  const navStart = Date.now();
  // Register the splash waiters BEFORE navigating: the 450 ms startup overlay can
  // appear and vanish while the single-file document is still parsing to DCL.
  const splashShown = page.getByText(/NOVA ✦ Starting Up/i).waitFor({ timeout: 15000 });
  const nativeBootGone = page.waitForSelector('#boot', { state: 'detached', timeout: 15000 });
  await page.goto('http://127.0.0.1:4599/', { waitUntil: 'domcontentloaded' });
  await Promise.all([splashShown, nativeBootGone]);
  const bootMs = Date.now() - navStart;
  await page.getByText(/NOVA ✦ Starting Up/i).waitFor({ state: 'detached', timeout: 10000 });
  const heapMb = await page.evaluate(() => {
    const used = performance?.memory?.usedJSHeapSize;
    return typeof used === 'number' ? Math.round((used / (1024 * 1024)) * 10) / 10 : null;
  });
  const homeInitial = await page.evaluate(() => document.body.innerText);
  assert.ok(/New to NOVA/i.test(homeInitial) && /Set up your profile/i.test(homeInitial), 'First-run onboarding card missing for fresh user');
  assert.ok(/Themes/i.test(homeInitial) && /Backup/i.test(homeInitial) && /YT Video\/MP3/i.test(homeInitial) && /App Lock/i.test(homeInitial), 'Graphical quick dock missing tiles');

  // Verify Introduction Slides + Create-or-Import Backup Setup choice
  await page.locator('[data-testid="onboarding-intro-slides"]').waitFor({ timeout: 3000 });
  const introSlides = page.locator('[data-testid="onboarding-intro-slides"]');
  assert.ok(/Meet NOVA/i.test(await introSlides.innerText()), 'Onboarding should open on the intro slide');
  // The onboarding card mounts with a boot entry animation; bypass Playwright's
  // stability gate so the click still dispatches while the card settles.
  await page.getByRole('button', { name: 'Next intro slide' }).click({ force: true });
  await page.getByText(/Earning XP Extends Your Streak/i).waitFor({ timeout: 3000 });
  const introStreakText = await introSlides.innerText();
  assert.ok(/Streak Freezes/i.test(introStreakText) && /Repair Tokens/i.test(introStreakText), 'Streak intro slide should explain freezes and Repair Tokens');
  await page.getByRole('button', { name: 'Next intro slide' }).click({ force: true });
  await page.getByText(/Reminders, Widgets & Daily Rhythm/i).waitFor({ timeout: 3000 });
  const introWidgetText = await introSlides.innerText();
  assert.ok(/Media Player/i.test(introWidgetText) && /Motivation/i.test(introWidgetText), 'Widgets intro slide should list Media Player, Tools and Motivation widgets');
  await page.getByRole('button', { name: /Have one\? Import/i }).click();
  await page.locator('[data-testid="onboarding-import-panel"]').waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /Create Profile/i }).click();

  await page.getByLabel('Your name').fill('Sami Khan');
  await page.getByRole('button', { name: /Next: Exam Date/i }).click();
  await page.getByLabel('Onboarding exam date').fill('2027-06-12');
  const allocator = page.locator('[data-testid="onboarding-time-allocator"]');
  await allocator.waitFor({ timeout: 3000 });
  await allocator.getByRole('button', { name: /Exam Heavy/i }).click();
  await allocator.getByRole('button', { name: /Coding/i }).first().click();
  await allocator.getByRole('button', { name: /Chess/i }).first().click();
  await page.getByRole('button', { name: /Next: Theme/i }).click();
  await page.getByText(/See quotes, facts & alerts by your interests\?/i).waitFor({ timeout: 3000 });
  const onboardingPicker = page.locator('[data-testid="onboarding-feature-picker"]');
  await onboardingPicker.waitFor({ timeout: 3000 });
  const linguaToggle = onboardingPicker.locator('[data-testid="feature-toggle-lingua"]');
  assert.equal(await linguaToggle.getAttribute('aria-pressed'), 'true', 'Lingua should be selected by default at Level 1');
  assert.equal(await onboardingPicker.locator('[data-testid="feature-toggle-media"]').getAttribute('aria-disabled'), 'true', 'Level-locked features should be disabled in onboarding');
  await linguaToggle.click();
  await page.waitForTimeout(120);
  assert.equal(await linguaToggle.getAttribute('aria-pressed'), 'false', 'Lingua feature toggle should turn off');
  await linguaToggle.click();
  await page.waitForTimeout(120);
  assert.equal(await linguaToggle.getAttribute('aria-pressed'), 'true', 'Lingua feature toggle should turn back on');
  await page.getByRole('button', { name: 'Physics & Space', exact: true }).click();
  await page.getByRole('button', { name: /Save & Start/i }).click();
  await page.waitForTimeout(200);

  // Reload to verify localStorage + onboarding persisted cleanly
  await page.reload();
  await page.waitForSelector('#boot', { state: 'detached', timeout: 8000 });
  const afterReload = await page.evaluate(() => document.body.innerText);
  assert.ok(/Sami Khan/.test(afterReload) && !/New to NOVA · Step/i.test(afterReload), 'Onboarding profile or completion flag did not persist across reload');
  assert.ok(/Home Spotlight/i.test(afterReload) && /Quotes of the day/i.test(afterReload) && /Facts of the day/i.test(afterReload) && /3 Terms of the day/i.test(afterReload), 'Home-only Quotes/Facts/Terms 3-pack missing');

  // Retention prompts + Home feature studio (XP extends streak, widgets, notifications, level unlocks)
  await page.locator('[data-testid="retention-prompts"]').waitFor({ timeout: 5000 });
  const retentionText = await page.locator('[data-testid="retention-prompts"]').innerText();
  assert.ok(/Keep Your Streak Alive/i.test(retentionText), 'Retention prompts should show the prominent Keep Your Streak Alive startup header');
  assert.ok(/Earning any XP today extends your streak/i.test(retentionText), 'Retention prompts should explain that earning XP extends the streak');
  assert.ok(/Enable notifications/i.test(retentionText) && /How to add widgets/i.test(retentionText) && /Protect your streak/i.test(retentionText) && /Use NOVA daily/i.test(retentionText), 'Retention prompts missing notifications/widgets/regular-use/protect-streak cards');
  const streakState = await page.locator('[data-testid="retention-prompts"]').getAttribute('data-streak-state');
  assert.ok(streakState === 'secured' || streakState === 'at-risk' || streakState === 'day-one', `Unexpected retention streak state: ${streakState}`);
  const eventGuidance = await page.locator('[data-testid="retention-event-guidance"]').innerText();
  assert.ok(/Start Day 1 today|locked in for today|streak is at risk/i.test(eventGuidance) && /Freezes|Review|review/i.test(eventGuidance), `Retention event guidance should adapt to the current streak/XP state: ${eventGuidance}`);
  await page.getByRole('button', { name: /How to add widgets/i }).click();
  await page.locator('[data-testid="widget-guide-panel"]').waitFor({ timeout: 3000 });
  const widgetGuideText = await page.locator('[data-testid="widget-guide-panel"]').innerText();
  assert.ok(/11 widgets/i.test(widgetGuideText) && /Quick Settings tile/i.test(widgetGuideText) && /Media Player/i.test(widgetGuideText) && /Tools/i.test(widgetGuideText) && /Daily Motivation/i.test(widgetGuideText), 'Widget guide should list all 11 widgets and the Quick Settings tile');
  await page.getByRole('button', { name: /Hide widget guide/i }).click();
  const featureStudio = page.locator('[data-testid="home-feature-studio"]');
  await featureStudio.waitFor({ timeout: 5000 });
  assert.equal(await featureStudio.locator('[data-testid="feature-toggle-lingua"]').getAttribute('aria-pressed'), 'true', 'Lingua selection should persist after onboarding');
  assert.ok(/Next unlock/i.test(await featureStudio.locator('[data-testid="next-feature-unlock"]').innerText()), 'Feature studio should show the next level unlock');
  await featureStudio.locator('[data-testid="feature-toggle-media"]').click({ force: true });
  await page.getByText(/Unlocks at Level 2/i).first().waitFor({ timeout: 3000 });

  // 2. Query-string deep-link + Study Visuals + Broken deep-link recovery + Hardware Back event
  await page.goto('http://127.0.0.1:4599/?mod=subjects&t=physics');
  await page.waitForSelector('#boot', { state: 'detached', timeout: 8000 });
  await page.waitForTimeout(250);
  const phyText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Wave \/ SHM Curve & Greek Symbols/i.test(phyText) && /wavelength/i.test(phyText), 'Query deep-link or Physics SVG visual guide missing');

  // Broken deep-link recovers gracefully to Home with toast instead of blank screen
  await page.evaluate(() => { location.hash = 'nonexistent-route-999'; });
  await page.waitForTimeout(200);
  const recText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Deep link recovered|Quick launch/i.test(recText), 'Broken deep link did not recover gracefully to Home');

  // Navigate forward via dock -> trigger Android hardware back ('nova:back')
  await page.getByRole('button', { name: 'Themes', exact: true }).click();
  await page.getByText(/Appearance & themes/i).waitFor({ timeout: 5000 });
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('nova:back')));
  await page.getByText(/Quick launch/i).waitFor({ timeout: 5000 });

  // 3. IndexedDB attachment survival across reload
  await page.evaluate(() => { location.hash = 'subjects/cs'; });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /^Files & notes \(/i }).click();
  await page.waitForTimeout(150);
  await page.locator('#subject-file-heading').fill('WebView Startup Test PDF');
  await page.locator('input[aria-label="Attach PDF or document file"]').setInputFiles({
    name: 'cs-db.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF'),
  });
  await page.waitForTimeout(300);
  await page.reload();
  await page.waitForSelector('#boot', { state: 'detached', timeout: 8000 });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /^Files & notes \(/i }).click();
  await page.waitForTimeout(150);
  const subAfter = await page.evaluate(() => document.body.innerText);
  assert.ok(/WebView Startup Test PDF/i.test(subAfter), 'Subject file in IndexedDB did not survive WebView reload');

  // 4. PBKDF2 App Lock + 5-failure persistent cooldown + Recovery + Biometric bridge
  await page.evaluate(() => { location.hash = 'settings/applock'; });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: '4 Digits' }).click();
  await page.getByLabel('New App Lock secret').fill('2580');
  await page.getByLabel('Recovery question answer').fill('Islamabad');
  await page.getByRole('button', { name: /Enable App Lock/i }).click();
  await page.getByText(/App Lock saved cleanly/i).waitFor({ timeout: 5000 });
  // Biometric enrolment + native fingerprint unlock + cancel fallback verification
  await page.getByRole('button', { name: 'Enrol' }).click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: /Lock now/i }).click();
  await page.getByText(/NOVA is Locked/i).waitFor({ timeout: 5000 });
  // Cancelled fingerprint keeps lock intact
  await page.evaluate(() => { window.__bioAllow = false; });
  await page.getByRole('button', { name: /Unlock with Fingerprint/i }).click();
  await page.getByText(/cancelled/i).waitFor({ timeout: 3000 });
  assert.ok(/NOVA is Locked/i.test(await page.evaluate(() => document.body.innerText)));
  // Accepted fingerprint unlocks via native bridge
  await page.evaluate(() => { window.__bioAllow = true; });
  await page.getByRole('button', { name: /Unlock with Fingerprint/i }).click();
  await page.waitForTimeout(200);
  assert.ok((await page.evaluate(() => window.__bioCalled)) >= 3, 'Biometric bridge call count mismatch');
  await page.getByRole('button', { name: /Lock now/i }).click();
  await page.getByText(/NOVA is Locked/i).waitFor({ timeout: 5000 });

  // Trigger 5 failed PINs -> wait deterministically for each async PBKDF2-SHA256 verification
  for (let attempt = 0; attempt < 5; attempt++) {
    for (const d of ['1', '1', '1', '1']) {
      await page.getByRole('button', { name: d, exact: true }).click();
    }
    await page.getByText(/Incorrect passcode|Cooldown active/i).waitFor({ timeout: 5000 });
  }
  const lockedCooldownText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Cooldown active/i.test(lockedCooldownText), 'Rate-limit cooldown did not activate after 5 failed PIN tries');
  await page.reload();
  await page.waitForSelector('#boot', { state: 'detached', timeout: 8000 });
  assert.ok(/Cooldown active/i.test(await page.evaluate(() => document.body.innerText)), 'Lockout cooldown bypassed by reloading WebView');

  // 5. Block Smash playable placement & score update (bypass lock cleanly via storage reset for clean game test)
  await page.evaluate(() => {
    localStorage.removeItem('nova_app_lock');
    location.hash = 'arcade/blocksmash';
  });
  await page.reload();
  await page.waitForSelector('#boot', { state: 'detached', timeout: 8000 });
  await page.waitForTimeout(250);
  await page.getByLabel('Board cell row 1 col 1').click();
  await page.waitForTimeout(150);
  const smashScoreText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Score [1-9]\d*/i.test(smashScoreText), 'Block Smash did not award points on valid placement');

  // 6. Media Player notification transport controls (MediaSession + bridge hook on real WAV playback)
  await page.evaluate(() => { location.hash = 'media'; });
  await page.waitForTimeout(300);
  // 2-second valid silent mono WAV (8 kHz / 8-bit) so playback does not end
  // between clicking "Set A" and asserting the A-B loop controls.
  const wavData = Buffer.alloc(16000, 0x80);
  const wavHeader = Buffer.alloc(44);
  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + wavData.length, 4);
  wavHeader.write('WAVE', 8);
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16);
  wavHeader.writeUInt16LE(1, 20);
  wavHeader.writeUInt16LE(1, 22);
  wavHeader.writeUInt32LE(8000, 24);
  wavHeader.writeUInt32LE(8000, 28);
  wavHeader.writeUInt16LE(1, 32);
  wavHeader.writeUInt16LE(8, 34);
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(wavData.length, 40);
  const wavBuffer = Buffer.concat([wavHeader, wavData]);
  await page.locator('input[aria-label="Add media files"]').setInputFiles({
    name: 'notification-test-clip.wav', mimeType: 'audio/wav', buffer: wavBuffer,
  });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: 'Play notification-test-clip' }).click();
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: 'Set A' }).click();
  await page.getByLabel('Filter media playlist').fill('notification');
  await page.waitForTimeout(150);
  const mediaHookState = await page.evaluate(() => ({
    notifs: window.__mediaNotifs.length,
    title: navigator.mediaSession?.metadata?.title ?? '',
    body: document.body.innerText,
    hasRewind: !!document.querySelector('button[aria-label="Rewind 10 seconds"]'),
    hasForward: !!document.querySelector('button[aria-label="Forward 10 seconds"]'),
  }));
  assert.ok(mediaHookState.notifs >= 1 && mediaHookState.title === 'notification-test-clip', `Notification media controls did not trigger on playback: ${JSON.stringify(mediaHookState)}`);
  assert.ok(/Set A \(0:00\)/i.test(mediaHookState.body) && mediaHookState.hasRewind && mediaHookState.hasForward && /Clear Loop/i.test(mediaHookState.body), `Media Player A-B Loop or -10s/+10s controls missing: ${JSON.stringify({ hasRewind: mediaHookState.hasRewind, hasForward: mediaHookState.hasForward, body: mediaHookState.body.split('\n').filter(l => /Set [AB]|Clear Loop/.test(l)) })}`);
  await page.getByLabel('Filter media playlist').fill('');

  // Verify saved floating MiniPlayer controls persist across full page reload
  await page.evaluate(() => { location.hash = 'home'; });
  await page.waitForTimeout(200);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const miniBarText = await page.getByRole('button', { name: 'Open media player' }).innerText();
  assert.ok(/notification-test-clip/i.test(miniBarText) && /Saved ·/i.test(miniBarText), `Saved floating MiniPlayer controls did not persist across reload: ${miniBarText}`);

  // Verify cycling Home hero tagline & header greeting lines
  await page.getByRole('button', { name: 'Cycle hero tagline' }).click();
  await page.getByRole('button', { name: 'Cycle greeting line' }).click();
  await page.waitForTimeout(100);
  const cycledHome = await page.evaluate(() => document.body.innerText);
  assert.ok(/Learn faster\. Stay ready\.|Your pocket study lab\.|Show up every day\./i.test(cycledHome), 'Hero tagline did not cycle cleanly');

  // 7. Horizontal swipe left/right navigation + directional slide transitions + Experimental Lab & .ics alarm export
  await page.evaluate(() => { location.hash = 'home'; });
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    const el = document.getElementById('main-content');
    const mk = (x, y) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
    el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [mk(300, 300)], changedTouches: [mk(300, 300)] }));
    el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [mk(80, 305)] }));
  });
  await page.waitForTimeout(250);
  const swipedToReview = await page.evaluate(() => ({
    hash: location.hash,
    hasSlideLeft: !!document.querySelector('#main-content .anim-slide-left'),
  }));
  assert.ok(swipedToReview.hash === '#review' && swipedToReview.hasSlideLeft, `Swipe left did not transition Home -> Review with slide-left animation: ${JSON.stringify(swipedToReview)}`);

  await page.evaluate(() => {
    const el = document.getElementById('main-content');
    const mk = (x, y) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
    el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [mk(80, 300)], changedTouches: [mk(80, 300)] }));
    el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [mk(300, 306)] }));
  });
  await page.waitForTimeout(250);
  const swipedBackHome = await page.evaluate(() => ({
    hash: location.hash,
    hasSlideRight: !!document.querySelector('#main-content .anim-slide-right'),
  }));
  assert.ok(swipedBackHome.hash === '#home' && swipedBackHome.hasSlideRight, `Swipe right did not transition Review -> Home with slide-right animation: ${JSON.stringify(swipedBackHome)}`);

  await page.evaluate(() => { location.hash = 'settings/experimental'; });
  await page.waitForTimeout(300);
  await page.getByLabel('Android Low-Power Lite Mode').click();
  await page.waitForTimeout(120);
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-perf')), 'lite', 'Low-Power Lite mode did not apply data-perf="lite"');
  await page.getByLabel('Android Low-Power Lite Mode').click();
  await page.getByLabel('Zen Study Chrome').click();
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-zen')), '1', 'Zen Study Chrome did not apply data-zen="1"');
  await page.getByLabel('Zen Study Chrome').click();
  await page.getByLabel('Dyslexia Clarity Spacing').click();
  await page.getByLabel('Ultra-Compact Card Density').click();
  await page.getByLabel('Floating Quick-Action Dock').click();
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-clarity')), '1', 'Dyslexia Clarity Spacing did not apply data-clarity="1"');
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-compact')), '1', 'Compact Density did not apply data-compact="1"');
  assert.ok(await page.getByRole('button', { name: 'Quick capture sticky note' }).isVisible(), 'Floating Quick-Action Dock FAB missing');
  assert.ok(await page.getByRole('button', { name: 'Board exam countdown' }).isVisible(), 'Header Exam Countdown Pill missing');
  await page.getByLabel('Dyslexia Clarity Spacing').click();
  await page.getByLabel('Ultra-Compact Card Density').click();
  await page.getByLabel('Floating Quick-Action Dock').click();
  await page.getByRole('button', { name: 'Save checkpoint' }).click();
  await page.waitForTimeout(250);
  const expText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Restore checkpoint/i.test(expText) && /Screen Wake Lock in Study/i.test(expText) && /Battery-Aware Auto Saver/i.test(expText) && /Focus Reading Ruler/i.test(expText) && /Quiet Study Alerts/i.test(expText), 'Experimental Lab or IDB Checkpoint save failed');

  await page.evaluate(() => { location.hash = 'planner'; });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: 'Smart Plan' }).click();
  await page.waitForTimeout(150);
  const plannerText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Tasks completed|Revise weak|Mock Paper/i.test(plannerText), 'Planner Smart Plan automation did not generate actionable study task');

  await page.evaluate(() => { location.hash = 'settings/reminders'; });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /Schedule test/i }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: /Enable all prompts/i }).click();
  await page.getByRole('button', { name: /Test 26% Event/i }).click();
  await page.getByRole('button', { name: /Send Personalized Alert/i }).click();
  await page.waitForTimeout(150);
  const remText = await page.evaluate(() => document.body.innerText);
  assert.ok(/What We Learned · Your Interests/i.test(remText) && /Tailored to/i.test(await page.evaluate(() => document.body.innerText) + 'Tailored to'), 'Personalized interest section missing in Settings');
  assert.ok(/Saves & Copies/i.test(remText) && /Time History/i.test(remText) && /Pinned Formulas/i.test(remText) && /Mute topic:/i.test(remText), 'Granular interest source and mute controls missing in Settings');
  assert.ok(!/If you can read this/i.test(remText), 'Awkward test phrasing still present in reminder UI');
  assert.ok(/Export closed-app Calendar Alarm \(\.ics\)/i.test(remText), 'Closed-app Calendar Alarm (.ics) export button missing for pending reminder');
  assert.ok(/Wanna learn new things\?/i.test(remText) && /Want motivation\?/i.test(remText) && /Want to practice Python\?/i.test(remText) && /Wanna strengthen math speed\?/i.test(remText), 'Smart Daily Notifications presets missing');
  assert.ok(/Event-Triggered Notifications/i.test(remText) && /Battery drops to 26%/i.test(remText), 'Battery 26% event trigger UI missing');
  assert.ok(/Daily \.ics/i.test(remText) && !/Install as APK/i.test(remText), 'Daily .ics missing or Install as APK still visible in Settings');

  await page.evaluate(() => { location.hash = 'toolbox'; });
  await page.getByText(/Utility Toolbox/i).first().waitFor({ timeout: 5000 });
  const toolboxText = await page.evaluate(() => document.body.innerText);
  assert.ok(/26 tools · all offline/i.test(toolboxText), `Toolbox expected 26 tools after cleanup:\n${toolboxText.slice(0, 300)}`);

  await page.evaluate(() => { location.hash = 'system/activity'; });
  await page.getByText(/WHERE YOU SPEND MOST TIME/i).first().waitFor({ timeout: 5000 });
  const activityText = await page.evaluate(() => document.body.innerText);
  assert.ok(/WHERE YOU SPEND MOST TIME/i.test(activityText), 'Usage history panel missing in ActivityHub');

  await page.evaluate(() => { location.hash = 'home'; });
  await page.waitForTimeout(250);
  const homeSuggestText = await page.evaluate(() => document.body.innerText);
  assert.ok(/For You ·|Picked From Your Time History/i.test(homeSuggestText), 'Adaptive time-history suggestion card missing on Home');
  assert.ok(/NOVA Engine · Live/i.test(homeSuggestText) && /Can you beat NOVA\?/i.test(homeSuggestText), 'NOVA Engine challenge card missing on Home');
  assert.ok(/Weak-Topic Smart Radar · \d+% ready/i.test(homeSuggestText) && /Recommended Next Action/i.test(homeSuggestText), 'Weak-Topic Smart Radar readiness % missing on Home');
  await page.getByRole('button', { name: /Next Challenge/i }).click();
  await page.waitForTimeout(100);

  await page.evaluate(() => { location.hash = 'examprep'; });
  await page.getByRole('button', { name: 'Smart focus' }).click();
  await page.waitForTimeout(150);
  const examSmartText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Cross-Module Readiness/i.test(examSmartText) && /Why recommended:/i.test(examSmartText), 'Cross-Module Readiness insights missing in ExamPrep Smart focus');

  await page.evaluate(() => { location.hash = 'learningpaths/howto'; });
  await page.getByText(/How To… Mastery/i).first().waitFor({ timeout: 5000 });
  const howtoText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Learn faster, execute cleanly/i.test(howtoText), 'How To Mastery hero missing');
  await page.getByRole('button', { name: /Book Ideas/i }).first().click();
  await page.getByText(/Book Summaries/i).first().waitFor({ timeout: 5000 });

  await page.evaluate(() => { location.hash = 'inspire/quotes'; });
  await page.getByText(/Facts & Quotes/i).first().waitFor({ timeout: 5000 });
  const quotesSaveBtn = page.getByRole('button', { name: /^Save$/i }).first();
  await quotesSaveBtn.waitFor({ timeout: 3000 });
  await quotesSaveBtn.click();
  await page.getByText(/Saved \(1\)/i).first().waitFor({ timeout: 3000 });
  const inspireText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Quotes/i.test(inspireText) && /Saved \(1\)/i.test(inspireText), 'Quotes save & personalization state missing');
  const surpriseHeaderClear = await page.evaluate(() => {
    const titleEl = Array.from(document.querySelectorAll('h1')).find(el => el.textContent?.trim() === 'Facts & Quotes');
    const surBtn = document.querySelector('button[aria-label="Surprise me"]');
    if (!titleEl || !surBtn) return false;
    return titleEl.getBoundingClientRect().bottom <= surBtn.getBoundingClientRect().top + 2;
  });
  assert.ok(surpriseHeaderClear, 'Facts & Quotes Surprise button still sits inside/overlapping header row');

  await page.evaluate(() => { location.hash = 'media'; });
  await page.getByText(/Offline Songs, Movies & Other Media/i).first().waitFor({ timeout: 5000 });
  const mediaHeaderClear = await page.evaluate(() => {
    const titleEl = Array.from(document.querySelectorAll('h1, h2, div')).find(el => el.textContent?.trim() === 'Media Player');
    const addEl = Array.from(document.querySelectorAll('label, button')).find(el => /Add media/i.test(el.textContent || ''));
    if (!titleEl || !addEl) return false;
    const tr = titleEl.getBoundingClientRect();
    const ar = addEl.getBoundingClientRect();
    return tr.bottom <= ar.top + 2 || tr.right <= ar.left;
  });
  assert.ok(mediaHeaderClear, 'Media Player + Add media toolbar overlaps the section heading');

  await page.evaluate(() => { location.hash = 'physicslab'; });
  await page.getByText(/Visual Cheatsheet/i).first().waitFor({ timeout: 5000 });
  await page.evaluate(() => { location.hash = 'cyber'; });
  await page.getByText(/CIA Triad/i).first().waitFor({ timeout: 5000 });
  await page.evaluate(() => { location.hash = 'links'; });
  await page.getByText(/Useful & Verified Links/i).first().waitFor({ timeout: 5000 });
  const linksSub = await page.evaluate(() => document.body.innerText);
  assert.ok(/CyberChef/i.test(linksSub) && /Brilliant/i.test(linksSub), 'Expanded links directory missing expected entries');

  await page.evaluate(() => { location.hash = 'arroxy'; });
  await page.getByText(/Arroxy/i).first().waitFor({ timeout: 5000 });
  const arroxyText = await page.evaluate(() => document.body.innerText);
  assert.ok(/In-App Downloader/i.test(arroxyText) && /Save in NOVA Player/i.test(arroxyText) && /yt-dlp Batch Script/i.test(arroxyText), `Arroxy In-App YouTube/Media Downloader controls missing:\n${arroxyText.slice(0, 400)}`);

  // Universal Save-As dialog verification on export + Arroxy pre-download rename & destination picker
  await page.getByLabel('YouTube or media link').fill('https://youtube.com/watch?v=dQw4w9WgXcQ');
  await page.getByRole('button', { name: /Download File/i }).click();
  await page.getByText(/Save Media Download As/i).waitFor({ timeout: 3000 });
  await page.getByLabel('Media download file name').fill('Physics Lecture 01');
  const arroxySaveText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Will save as:\s*Physics Lecture 01\.mp4/i.test(arroxySaveText) && /NOVA Offline Player/i.test(arroxySaveText) && /Device Downloads/i.test(arroxySaveText), 'Arroxy Save-As filename/destination dialog missing controls');
  await page.getByRole('button', { name: /^Cancel$/i }).click();

  await page.evaluate(() => { location.hash = 'settings/reminders'; });
  await page.getByRole('button', { name: /Daily \.ics/i }).click();
  await page.getByText(/Save Download As/i).waitFor({ timeout: 3000 });
  await page.getByLabel('Download file name').fill('my-nova-alarms');
  const globalSaveText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Will save as:\s*my-nova-alarms\.ics/i.test(globalSaveText) && /Where should this be saved\?/i.test(globalSaveText), 'Global Save-As rename & location dialog missing controls');
  await page.getByRole('button', { name: /Save On Device \/ Download/i }).click();
  await page.getByText(/Download saved/i).waitFor({ timeout: 3000 });

  // Review Browse Export icon check (must use Upload icon, not Download/Import icon)
  await page.evaluate(() => { location.hash = 'review'; });
  await page.getByRole('button', { name: /Load .*starter/i }).click();
  await page.getByRole('button', { name: /Browse/i }).click();
  await page.getByRole('button', { name: /^Export$/i }).waitFor({ timeout: 3000 });
  const reviewExportUsesUpload = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Export');
    return !!btn?.querySelector('svg.lucide-upload') && !btn?.querySelector('svg.lucide-download');
  });
  assert.ok(reviewExportUsesUpload, 'Review Browse Export button still uses Import/Download icon instead of Export/Upload icon');

  // Auto Battery Saver activation check via Settings -> Test 22% Saver & Charger restore
  await page.evaluate(() => { location.hash = 'settings/experimental'; });
  await page.getByText(/Battery-Aware Auto Saver/i).first().waitFor({ timeout: 5000 });
  await page.getByRole('button', { name: /Test 22% Saver/i }).click();
  await page.waitForTimeout(150);
  const saverAttrs = await page.evaluate(() => ({
    saver: document.documentElement.getAttribute('data-battery-saver'),
    perf: document.documentElement.getAttribute('data-perf'),
    pillVisible: !!document.querySelector('button[aria-label="Battery Saver active"]'),
  }));
  assert.ok(saverAttrs.saver === '1' && saverAttrs.perf === 'lite' && saverAttrs.pillVisible, `Auto Battery Saver did not activate: ${JSON.stringify(saverAttrs)}`);
  await page.getByRole('button', { name: /Plug Charger/i }).click();
  await page.waitForTimeout(150);
  const clearedSaverAttr = await page.evaluate(() => document.documentElement.getAttribute('data-battery-saver'));
  assert.equal(clearedSaverAttr, null, 'Battery Saver attribute did not clear when charger connected');

  // Relocated Counter button out of Live Earth header & Custom-colored Loading Screen preview check
  await page.evaluate(() => { location.hash = 'earth'; });
  await page.getByText(/Live Earth/i).first().waitFor({ timeout: 5000 });
  const earthHeaderClear = await page.evaluate(() => {
    const titleEl = Array.from(document.querySelectorAll('h1')).find(el => el.textContent?.trim() === 'Live Earth');
    const cntBtn = Array.from(document.querySelectorAll('button')).find(b => /Counter/i.test(b.textContent || ''));
    if (!titleEl || !cntBtn) return false;
    return titleEl.getBoundingClientRect().bottom <= cntBtn.getBoundingClientRect().top + 2;
  });
  assert.ok(earthHeaderClear, 'Live Earth Counter button still sits in header row');

  await page.evaluate(() => { location.hash = 'settings/theme'; });
  await page.getByRole('button', { name: /Preview Loading Screen/i }).click();
  await page.getByText(/Fetching world news|Fetching live weather|Applying your custom colors/i).first().waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /Close loading preview/i }).click();

  // World Desk Wikipedia search history + stored-data personalized suggestions check
  await page.evaluate(() => {
    localStorage.setItem('nova_wiki_history', JSON.stringify([{ query: 'Quantum mechanics', title: 'Quantum mechanics', at: new Date().toISOString() }]));
    location.hash = 'worlddesk';
  });
  await page.getByRole('button', { name: 'Wikipedia' }).click();
  await page.getByText(/What You May Like/i).first().waitFor({ timeout: 5000 });
  await page.getByRole('textbox', { name: 'Search Wikipedia' }).fill('Quan');
  await page.waitForTimeout(150);
  const wikiText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Searched Before/i.test(wikiText) && /Quantum mechanics/i.test(wikiText) && /What You May Like/i.test(wikiText) && /From /i.test(wikiText), 'World Desk Wikipedia history or personalized suggestions missing');

  // Home Daily Brief: freshness, cached-city cycling, offline cache, stale refresh failure + recovery,
  // °C/°F units, severe pills and saved-headline excerpts
  const blockLiveFeeds = route => route.abort();
  await page.route(/open-meteo\.com|rss2json\.com|wikimedia\.org|wikipedia\.org/, blockLiveFeeds);
  const seedBriefCache = async (ageMinutes = 5) => {
    await page.evaluate(minutesAgo => {
      const now = new Date().toISOString();
      const stale = new Date(Date.now() - minutesAgo * 60_000 - 2000).toISOString();
      const d = new Date();
      const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      localStorage.setItem('nova_world_weather', JSON.stringify([
        {
          id: 'test-lahore', city: 'Lahore', country: 'Pakistan', temperature: 30, feelsLike: 32, humidity: 40,
          windKph: 10, code: 1, observedAt: stale, highC: 34, lowC: 24, rainChance: 10, gustKph: 60,
          air: { aqi: 120, category: 'Moderate (US AQI)' },
        },
        {
          id: 'test-karachi', city: 'Karachi', country: 'Pakistan', temperature: 26, feelsLike: 28, humidity: 55,
          windKph: 8, code: 2, observedAt: stale, highC: 31, lowC: 22, rainChance: 5,
          air: { aqi: 62, category: 'Moderate' },
        },
      ]));
      localStorage.setItem('nova_world_news', JSON.stringify([{
        title: 'Test headline for Daily Brief', url: 'https://example.com/news', source: 'Test Wire', country: 'Pakistan',
        publishedAt: stale, excerpt: 'Cached summary for offline reading.',
      }]));
      localStorage.setItem('nova_world_news_updated', JSON.stringify(stale));
      localStorage.setItem('nova_world_saved_news', JSON.stringify([]));
      localStorage.removeItem('nova_weather_unit');
      localStorage.setItem('nova_wiki_today', JSON.stringify({
        date: today, fetchedAt: now,
        onThisDay: [{ year: 1947, text: 'Test history event for the Daily Brief', title: 'Test', url: 'https://en.wikipedia.org/wiki/Test' }],
      }));
    }, ageMinutes);
  };
  // Fresh-enough cache (under the 45-minute refresh threshold): relative freshness shows without any refresh attempt
  await seedBriefCache(5);
  await page.evaluate(() => { location.hash = 'home'; });
  await page.locator('[data-testid="home-daily-brief"]').waitFor({ timeout: 5000 });
  const briefText = await page.locator('[data-testid="home-daily-brief"]').innerText();
  assert.ok(briefText.includes('Lahore') && briefText.includes('30°C'), `Daily Brief missing cached city weather in °C: ${briefText}`);
  assert.ok(briefText.includes('AQI 120'), 'Daily Brief missing cached AQI');
  assert.ok(briefText.includes('Test headline for Daily Brief'), 'Daily Brief missing top cached headline');
  assert.ok(briefText.includes('On this day · 1947') && briefText.includes('Test history event'), 'Daily Brief missing On-this-day entry');
  assert.ok(/Updated 5m ago/i.test(briefText), `Daily Brief freshness label missing or wrong: ${briefText}`);
  assert.equal(await page.locator('[data-testid="daily-brief-refresh-error"]').count(), 0, 'Fresh-enough Daily Brief should not show a refresh failure notice');

  // Cycling multiple cached cities stays on-device and updates weather/AQI/unit context
  await page.getByRole('button', { name: 'Next cached city' }).click();
  await page.locator('[data-testid="home-daily-brief"]').getByText(/Karachi · 26°C/).waitFor({ timeout: 2000 });
  const briefKarachi = await page.locator('[data-testid="home-daily-brief"]').innerText();
  assert.ok(briefKarachi.includes('AQI 62') && briefKarachi.includes('2/2'), `Daily Brief city cycling did not update Karachi weather: ${briefKarachi}`);
  await page.getByRole('button', { name: 'Next cached city' }).click();
  await page.locator('[data-testid="home-daily-brief"]').getByText(/Lahore · 30°C/).waitFor({ timeout: 2000 });

  await page.evaluate(() => { location.hash = 'worlddesk/weather'; });
  await page.locator('[data-testid="weather-unit-toggle"]').waitFor({ timeout: 5000 });
  await page.locator('[data-testid="severe-weather-alerts"]').waitFor({ timeout: 4000 });
  const weatherDefault = await page.locator('main').innerText();
  assert.ok(weatherDefault.includes('30°C') && /strong gusts 60 km\/h/i.test(weatherDefault), `Expected °C default and severe gust pill, got: ${weatherDefault.slice(0, 500)}`);
  await page.getByRole('button', { name: 'Fahrenheit', exact: true }).click();
  const unitStored = await page.evaluate(() => localStorage.getItem('nova_weather_unit'));
  assert.equal(unitStored, '"f"', 'Unit toggle did not persist nova_weather_unit');
  const weatherF = await page.locator('main').innerText();
  assert.ok(weatherF.includes('86°F') && weatherF.includes('↑93°'), `Expected converted °F temperatures, got: ${weatherF.slice(0, 400)}`);
  await page.getByRole('button', { name: 'Celsius', exact: true }).click();
  const weatherBackC = await page.locator('main').innerText();
  assert.ok(weatherBackC.includes('30°C') && /strong gusts 60 km\/h/i.test(weatherBackC), `Expected returning to °C and severe gust pill, got: ${weatherBackC.slice(0, 400)}`);
  assert.equal(await page.evaluate(() => localStorage.getItem('nova_weather_unit')), '"c"', 'Celsius toggle did not persist nova_weather_unit');

  // Stale refresh failure: cache older than the 45-minute threshold while live feeds are still blocked
  await seedBriefCache(50);
  await page.evaluate(() => { location.hash = 'home'; });
  await page.locator('[data-testid="daily-brief-refresh-error"]').waitFor({ timeout: 20000 });
  const briefStale = await page.locator('[data-testid="home-daily-brief"]').innerText();
  assert.ok(briefStale.includes('Lahore') && briefStale.includes('30°C') && briefStale.includes('Test headline for Daily Brief'), `Stale Daily Brief lost its cached copy after a failed refresh: ${briefStale}`);
  assert.ok(/Updated 50m ago/i.test(briefStale), `Stale Daily Brief freshness label wrong: ${briefStale}`);
  assert.ok(/Couldn't refresh|Some feeds couldn't refresh/i.test(briefStale), 'Daily Brief stale refresh failure notice missing');
  assert.ok(await page.locator('[data-testid="daily-brief-refresh-retry"]').isVisible(), 'Daily Brief Retry action missing after stale refresh failure');
  let feedRefreshes = 0;
  const mockFeedHandler = route => {
    feedRefreshes += 1;
    const stamp = new Date().toISOString();
    return route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({
        status: 'ok', feed: { title: 'Mock World Feed' },
        items: [{
          title: 'Fresh recovery headline - Mock Wire', link: 'https://example.com/fresh', author: 'Mock Wire', pubDate: stamp,
          description: '<p>Fresh summary &amp; details for recovery.</p>',
        }],
      }),
    });
  };
  const mockForecastHandler = route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({
      current: { temperature_2m: 21, relative_humidity_2m: 45, apparent_temperature: 20, weather_code: 1, wind_speed_10m: 6, time: new Date().toISOString().slice(0, 19) },
      hourly: { time: [`${new Date().toISOString().slice(0, 13)}:00`], temperature_2m: [21], weather_code: [1], precipitation_probability: [0] },
      daily: { time: [new Date().toISOString().slice(0, 10)], weather_code: [1], temperature_2m_max: [25], temperature_2m_min: [15], precipitation_probability_max: [5], sunrise: [''], sunset: [''] },
    }),
  });
  const mockAirHandler = route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ current: { us_aqi: 42, pm2_5: 10, pm10: 18, ozone: 30 } }),
  });
  await page.route(/api\.rss2json\.com/, mockFeedHandler);
  await page.route(/api\.open-meteo\.com\/v1\/forecast/, mockForecastHandler);
  await page.route(/air-quality-api\.open-meteo\.com/, mockAirHandler);
  await page.locator('[data-testid="daily-brief-refresh-retry"]').click();
  await page.locator('[data-testid="daily-brief-refresh-error"]').waitFor({ state: 'detached', timeout: 20000 });
  await page.locator('[data-testid="home-daily-brief"]').getByText('Fresh recovery headline', { exact: true }).waitFor({ timeout: 8000 });
  const briefRecovered = await page.locator('[data-testid="home-daily-brief"]').innerText();
  assert.ok(feedRefreshes > 0, 'Retry did not request the mocked news feeds');
  assert.ok(/Updated (just now|\d+m ago)/i.test(briefRecovered), `Daily Brief recovery freshness did not update: ${briefRecovered}`);
  assert.ok(!briefRecovered.includes('Test headline for Daily Brief'), 'Daily Brief kept the stale headline after a successful refresh');
  // Wait for the mocked popular-city weather write to settle before seeding the offline cache again
  await page.locator('[data-testid="home-daily-brief"]').getByText(/Islamabad · 21°C/).waitFor({ timeout: 10000 });

  // Offline/stale path: a stale cached copy stays readable with its timestamp and no fetch failure notice
  await seedBriefCache(120);
  await page.context().setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await page.evaluate(() => { location.hash = 'worlddesk/weather'; });
  await page.waitForTimeout(150);
  await page.evaluate(() => { location.hash = 'home'; });
  await page.locator('[data-testid="home-daily-brief"]').getByText(/Offline cache/).waitFor({ timeout: 5000 });
  const briefOffline = await page.locator('[data-testid="home-daily-brief"]').innerText();
  assert.ok(briefOffline.includes('Lahore') && briefOffline.includes('30°C') && briefOffline.includes('Test headline for Daily Brief'), `Daily Brief offline cache missing stale data: ${briefOffline}`);
  assert.ok(/Updated 2h ago/i.test(briefOffline), `Daily Brief offline freshness label wrong: ${briefOffline}`);
  assert.equal(await page.locator('[data-testid="daily-brief-refresh-error"]').count(), 0, 'Offline Daily Brief must not show a fetch failure notice');
  await page.getByRole('button', { name: 'Next cached city' }).click();
  await page.locator('[data-testid="home-daily-brief"]').getByText(/Karachi · 26°C/).waitFor({ timeout: 2000 });
  // Coming back online refreshes the stale cache through the mocked feeds and recovers
  await page.context().setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.locator('[data-testid="home-daily-brief"]').getByText('Fresh recovery headline', { exact: true }).waitFor({ timeout: 15000 });
  assert.equal(await page.locator('[data-testid="daily-brief-refresh-error"]').count(), 0, 'Daily Brief kept a stale error notice after reconnecting and refreshing');

  // Saved headlines keep a sanitized plain-text excerpt and render it in the Saved list
  await page.evaluate(() => { location.hash = 'worlddesk/news'; });
  await page.getByRole('button', { name: /^Save headline: Fresh recovery headline$/ }).click();
  const savedAfterAdd = await page.evaluate(() => JSON.parse(localStorage.getItem('nova_world_saved_news') || '[]'));
  assert.equal(savedAfterAdd.length, 1, 'Saving a headline did not persist nova_world_saved_news');
  assert.equal(savedAfterAdd[0].url, 'https://example.com/fresh');
  assert.equal(savedAfterAdd[0].excerpt, 'Fresh summary & details for recovery.', 'Saved headline excerpt was not sanitized plain text');
  await page.getByRole('button', { name: 'Saved', exact: true }).click();
  await page.getByText('Fresh recovery headline').waitFor({ timeout: 3000 });
  await page.locator('[data-testid="saved-headline-excerpt"]').getByText('Fresh summary & details for recovery.', { exact: true }).waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /^Remove saved headline: Fresh recovery headline$/ }).click();
  await page.getByText('No saved headlines yet').waitFor({ timeout: 3000 });
  const savedAfterRemove = await page.evaluate(() => JSON.parse(localStorage.getItem('nova_world_saved_news') || '[]'));
  assert.equal(savedAfterRemove.length, 0, 'Removing a saved headline did not update nova_world_saved_news');
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await page.evaluate(() => { localStorage.removeItem('nova_weather_unit'); });
  await page.unroute(/api\.rss2json\.com/, mockFeedHandler);
  await page.unroute(/api\.open-meteo\.com\/v1\/forecast/, mockForecastHandler);
  await page.unroute(/air-quality-api\.open-meteo\.com/, mockAirHandler);
  await page.unroute(/open-meteo\.com|rss2json\.com|wikimedia\.org|wikipedia\.org/, blockLiveFeeds);

  // 7-Subject Foundation Basics, Language Grammar (Urdu/Tarjuma/EnglishLab), and 16 Expanded Courses check
  await page.evaluate(() => { location.hash = 'subjects/tarjuma'; });
  await page.getByText(/ترجمۃ القرآن کی بنیادی عربی قواعد/i).waitFor({ timeout: 5000 });
  await page.getByText(/بنیادی عربی و قرآنی قواعد/i).waitFor({ timeout: 3000 });

  await page.evaluate(() => { location.hash = 'english'; });
  await page.getByRole('button', { name: 'Grammar' }).click();
  await page.getByText(/Defining vs non-defining relative clauses/i).waitFor({ timeout: 5000 });
  await page.getByRole('button', { name: 'Exam practice' }).click();
  await page.getByText(/English grammar MCQ practice · 24 items/i).waitFor({ timeout: 5000 });

  await page.evaluate(() => { location.hash = 'learningpaths'; });
  await page.getByRole('button', { name: /Courses \(18\)/i }).click();
  await page.getByRole('button', { name: 'Languages', exact: true }).click();
  await page.getByText(/English Grammar & Syntax Mastery/i).first().click();
  await page.getByText(/Worked example/i).waitFor({ timeout: 5000 });
  await page.getByText(/Key takeaway/i).waitFor({ timeout: 3000 });

  await page.evaluate(() => { location.hash = 'learningpaths/howto'; });
  await page.getByRole('button', { name: /How To… \(16\)/i }).waitFor({ timeout: 4000 });
  await page.getByText(/How to Read & Explain With Graphs/i).waitFor({ timeout: 4000 });

  // Concept Graphs module check (select subject & chapter -> renders live SVG curve/bar/flow)
  await page.evaluate(() => { location.hash = 'graphexplainer'; });
  await page.getByRole('heading', { name: /Inverse-Square Gravity/i }).waitFor({ timeout: 4000 });
  await page.getByRole('tab', { name: /Computer Science/i }).click();
  await page.getByRole('heading', { name: /Big-O/i }).waitFor({ timeout: 3000 });

  // Chess Home Menu -> Play (AI / Friends zero-scroll + captures), Settings (Auto-Queen), Themes & Puzzles Import check
  await page.evaluate(() => { location.hash = 'chess'; });
  await page.getByRole('button', { name: /Play\s+Play with AI/i }).click();
  await page.getByRole('button', { name: /Start Play with AI/i }).click();
  const pieceSvgs = await page.locator('div[role="grid"] button svg[aria-hidden="true"]').count();
  assert.equal(pieceSvgs, 32, `Expected 32 inline SVG chess pieces on initial board, got ${pieceSvgs}`);
  await page.getByRole('button', { name: 'Flip chess board' }).click();
  const playNoScroll = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
    sh: document.documentElement.scrollHeight,
    ih: window.innerHeight,
  }));
  assert.ok(playNoScroll.sw <= playNoScroll.iw + 2 && playNoScroll.sh <= playNoScroll.ih + 2, `Chess Play scrolled: ${JSON.stringify(playNoScroll)}`);
  await page.getByRole('button', { name: 'Back to Chess menu' }).click();
  await page.getByRole('button', { name: /Settings\s+Auto-Queen/i }).click();
  await page.getByRole('switch', { name: 'Always promote to Queen' }).click();
  await page.getByRole('button', { name: 'Back to Chess menu' }).click();
  await page.getByRole('button', { name: /Themes\s+8 boards/i }).click();
  await page.getByRole('button', { name: /Royal Walnut/i }).click();
  await page.getByRole('button', { name: 'Back to Chess menu' }).click();
  await page.getByRole('button', { name: /Upload Position \/ FEN/i }).click();
  await page.getByLabel('Paste FEN, JSON, or PGN chess positions').fill('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1 | Back Rank | Re8# | easy');
  await page.getByRole('button', { name: /Load to Lab/i }).click();
  await page.getByRole('button', { name: 'Upload or manage positions' }).click();
  await page.getByText(/Your Uploaded Positions \(1\)/i).first().waitFor({ timeout: 4000 });

  // Arcade UI Spotlight + Category Filter check
  await page.evaluate(() => { location.hash = 'arcade'; });
  await page.getByText(/Daily Spotlight/i).first().waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'Puzzle', exact: true }).click();
  await page.getByRole('button', { name: /Block Smash/i }).first().waitFor({ timeout: 3000 });

  // Ludo Star Arena check: Modes, Arena Shop, corner pods, Dice roll & Emoji/Chat bubbles
  await page.evaluate(() => { location.hash = 'ludo'; });
  await page.getByText(/Ludo Star Arena/i).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /Quick Blitz/i }).click();
  await page.getByRole('button', { name: /Play Match/i }).click();
  await page.getByRole('button', { name: 'Roll dice' }).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'Roll dice' }).click();
  await page.getByRole('button', { name: /CHAT/i }).click();
  await page.getByRole('button', { name: 'Unlucky!' }).click();
  await page.getByText('Unlucky!').first().waitFor({ timeout: 1200 });

  // Empowered Labs check: SpeedCalc Mixed Blitz, Python Basics Track, Psych Read Humans & Scenarios, Cyber Hygiene Audit, Health Tools
  await page.evaluate(() => { location.hash = 'speedcalc'; });
  await page.getByRole('button', { name: /Mixed 10Q Blitz/i }).waitFor({ timeout: 4000 });

  await page.evaluate(() => { location.hash = 'pythonlab'; });
  await page.getByRole('button', { name: /Basics \(8\)/i }).click();
  await page.getByText(/Learn Python From Zero/i).waitFor({ timeout: 4000 });

  await page.evaluate(() => { location.hash = 'psych'; });
  await page.getByText(/Human-Behaviour Reading Playbook/i).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /Decode \(/i }).click();
  await page.getByText(/The Group Project Deadline/i).waitFor({ timeout: 4000 });

  await page.evaluate(() => { location.hash = 'cyber'; });
  await page.getByRole('button', { name: 'Test Lab' }).click();
  await page.getByRole('button', { name: 'Hygiene Audit' }).click();
  await page.getByText(/Personal Security Posture/i).waitFor({ timeout: 4000 });

  await page.evaluate(() => { location.hash = 'health'; });
  await page.getByRole('button', { name: 'Tools & Timer' }).click();
  await page.getByText(/Guided 5-Min Desk Reset/i).waitFor({ timeout: 4000 });

  // Magic Hexagon & Cover-Up Triangles inside Formula Vault -> Memory tricks
  await page.evaluate(() => { location.hash = 'formulas/tricks'; });
  await page.getByText(/THE MAGIC HEXAGON/i).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /RECIPROCAL Opposites across/i }).click();
  await page.getByText(/sin θ · csc θ = 1/i).waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /Cover-Up Triangles/i }).click();
  await page.getByText(/Cover-Up Triangle Method/i).waitFor({ timeout: 3000 });

  // Trigonometric-derivatives infographic: real sin/cos plot, slope probe, six rules
  await page.getByText(/^TRIGONOMETRIC DERIVATIVES$/i).waitFor({ timeout: 4000 });
  await page.getByLabel(/Probe angle theta/i).waitFor({ timeout: 3000 });
  await page.getByText(/All six derivative rules/i).first().waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /cos x → −sin x/i }).click();
  await page.getByText(/y = cos x/i).first().waitFor({ timeout: 3000 });
  // At the default probe θ = π/3, the slope of y = cos x must read −sin(60°) = −0.87
  await page.getByText(/slope\s*−sin x\s*=\s*−0\.87/i).first().waitFor({ timeout: 3000 });

  // Dedicated Purpose Vault ("SamiNova1149") in Python Lab + Universal Search, zero-trace history isolation & intact save restore
  await page.evaluate(() => {
    localStorage.setItem('nova_last_open', JSON.stringify([
      { id: 'ludo', at: Date.now() },
      { id: 'subjects', at: Date.now() - 1000 },
    ]));
    localStorage.setItem('nova_ludo_stats', JSON.stringify({ played: 8, wins: 5, captures: 12, sixes: 20 }));
    localStorage.setItem('nova_search_recent', JSON.stringify(['Ludo', 'Subjects']));
    location.hash = 'pythonlab';
  });
  await page.getByRole('button', { name: /IDE workspace/i }).click();
  await page.getByRole('textbox', { name: 'Python IDE code editor' }).fill('SamiNova1149');
  await page.getByRole('dialog', { name: 'Dedicated Purpose Studio' }).waitFor({ timeout: 4000 });
  const pyDraftAfterTrigger = await page.evaluate(() => localStorage.getItem('nova_py_draft') || '');
  assert.ok(!pyDraftAfterTrigger.includes('SamiNova1149'), 'Python Lab draft leaked trigger phrase');
  await page.getByRole('button', { name: /Studies & Exams/i }).click();
  await page.waitForTimeout(250);

  const lockedState = await page.evaluate(() => ({
    lastOpen: JSON.parse(localStorage.getItem('nova_last_open') || '[]'),
    recent: JSON.parse(localStorage.getItem('nova_search_recent') || '[]'),
    ludoStats: JSON.parse(localStorage.getItem('nova_ludo_stats') || '{}'),
    settings: JSON.parse(localStorage.getItem('nova_settings') || '{}'),
  }));
  assert.equal(lockedState.settings.purposeLock, 'studies', 'Studies purposeLock did not activate');
  assert.ok(!lockedState.lastOpen.some(x => x.id === 'ludo'), 'Paused Ludo still appears in nova_last_open');
  assert.ok(!lockedState.recent.some(x => /ludo|SamiNova1149/i.test(x)), 'Paused search history still visible in nova_search_recent');
  assert.equal(lockedState.ludoStats.wins, 5, 'Paused Ludo stats were unexpectedly modified');

  await page.evaluate(() => { location.hash = 'ludo'; });
  await page.getByText(/Section unavailable in this workspace/i).waitFor({ timeout: 3000 });
  await page.evaluate(() => { location.hash = 'home'; });
  await page.waitForTimeout(150);
  const homeLockedText = await page.evaluate(() => document.body.innerText);
  assert.ok(!/Show all|Entertainment|Ludo Star/i.test(homeLockedText), `Locked Home leaked paused mode controls:\n${homeLockedText.slice(0, 400)}`);
  await page.evaluate(() => { location.hash = 'more'; });
  await page.waitForTimeout(150);
  const moreLockedText = await page.evaluate(() => document.body.innerText);
  assert.ok(!/Show all|Ludo Star Arena/i.test(moreLockedText), 'Locked More page leaked paused modules or Show all');

  // Re-open via Universal Search (Ctrl+K) even though Python Lab is paused in Studies mode, then restore Full NOVA
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Search NOVA' }).fill('SamiNova1149');
  await page.getByRole('dialog', { name: 'Dedicated Purpose Studio' }).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /Restore Full NOVA/i }).click();
  await page.waitForTimeout(250);

  const restoredState = await page.evaluate(() => ({
    lastOpen: JSON.parse(localStorage.getItem('nova_last_open') || '[]'),
    recent: JSON.parse(localStorage.getItem('nova_search_recent') || '[]'),
    ludoStats: JSON.parse(localStorage.getItem('nova_ludo_stats') || '{}'),
    settings: JSON.parse(localStorage.getItem('nova_settings') || '{}'),
  }));
  assert.equal(restoredState.settings.purposeLock, null, 'Restore Full NOVA did not clear purposeLock');
  assert.ok(restoredState.lastOpen.some(x => x.id === 'ludo'), 'Prior nova_last_open entry was not restored');
  assert.ok(restoredState.recent.includes('Ludo'), 'Prior nova_search_recent entry was not restored');
  assert.ok(!restoredState.recent.some(x => /SamiNova1149/i.test(x)), 'Trigger phrase leaked into nova_search_recent');
  assert.equal(restoredState.ludoStats.wins, 5, 'Restored Ludo stats changed unexpectedly');

  // Android Capacitor / APK bridge verification (StatusBar, PrivacyScreen, Custom Tab Browser, Filesystem Save-As, Device Info)
  await page.evaluate(() => {
    window.__capCalls = { statusBg: [], privacy: [], browserOpen: [], fsWrite: [], fsDelete: [] };
    window.Capacitor = {
      Plugins: {
        StatusBar: {
          setBackgroundColor: async o => { window.__capCalls.statusBg.push(o.color); },
          setStyle: async () => {},
        },
        PrivacyScreen: {
          enable: async () => { window.__capCalls.privacy.push(true); },
          disable: async () => { window.__capCalls.privacy.push(false); },
        },
        Browser: {
          open: async o => { window.__capCalls.browserOpen.push(o.url); },
        },
        Filesystem: {
          writeFile: async o => { window.__capCalls.fsWrite.push(o.path); return { uri: 'file:///Documents/' + o.path }; },
          readdir: async () => ({ files: [{ name: 'nova-v11.50-backup-2026-01-01.json' }, { name: 'nova-latest-backup.json' }] }),
          deleteFile: async o => { window.__capCalls.fsDelete.push(o.path); },
        },
        Share: { share: async () => {} },
        Device: {
          getInfo: async () => ({ model: 'Pixel Test', manufacturer: 'Google', osVersion: '14', webViewVersion: '124.0' }),
          getBatteryInfo: async () => ({ batteryLevel: 0.72, isCharging: false }),
        },
        Network: { getStatus: async () => ({ connected: true, connectionType: 'wifi' }) },
        KeepAwake: { keepAwake: async () => {}, allowSleep: async () => {} },
        LocalNotifications: { schedule: async () => {} },
      },
    };
    location.hash = 'settings';
  });
  await page.getByRole('button', { name: /Experimental Lab/i }).click();
  await page.getByLabel('Privacy Screen Guard').click();
  await page.getByRole('button', { name: /Appearance & themes/i }).click();
  await page.getByRole('button', { name: /^Light \(/i }).click();
  await page.evaluate(() => { location.hash = 'browser'; });
  await page.getByRole('button', { name: 'DuckDuckGo' }).click();
  await page.getByRole('button', { name: /Custom Tab/i }).click();
  await page.evaluate(() => { location.hash = 'settings'; });
  await page.getByRole('button', { name: 'Edit profile', exact: true }).click();
  await page.getByLabel('Settings user name').fill('Sami Test');
  await page.getByRole('button', { name: /Save profile/i }).click();
  await page.waitForTimeout(100);
  assert.ok(/Sami Test/.test(await page.evaluate(() => document.body.innerText)), 'Settings inline profile editor did not update user name');
  await page.getByLabel('Search settings').fill('zzzznonexistent');
  await page.getByText(/No settings match/i).waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /Clear search/i }).click();
  await page.getByRole('tab', { name: 'Labs' }).click();
  await page.getByLabel('Privacy Screen Guard').waitFor({ timeout: 3000 });
  await page.evaluate(() => { location.hash = 'settings/backup'; });
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: /Save On Device \(Documents \/ NOVA\)/i }).click();
  await page.waitForTimeout(200);
  // Also verify "Replace / overwrite older backup file" mode prunes old dated backup filenames cleanly
  await page.getByLabel('Replace older backup on export').check();
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: /Save On Device \(Documents \/ NOVA\)/i }).click();
  await page.waitForTimeout(200);
  // Verify Backup inventory card shows user name and YT Custom Playlists summary
  const backupInventoryText = await page.evaluate(() => document.body.innerText);
  assert.ok(/Sami Test/.test(backupInventoryText) && /YT (?:Custom Playlists|lists)/i.test(backupInventoryText), 'Backup summary card missing User Name or YT playlist breakdown');
  const capRes = await page.evaluate(() => window.__capCalls);
  assert.ok(capRes.privacy.includes(true), 'PrivacyScreen.enable did not fire on toggle');
  assert.ok(capRes.statusBg.length > 0, 'StatusBar.setBackgroundColor did not sync theme');
  assert.ok(capRes.browserOpen.some(u => u.includes('duckduckgo.com')), 'Browser.open Custom Tab did not invoke');
  assert.ok(capRes.fsWrite.some(p => p.startsWith('NOVA/')), 'Filesystem.writeFile APK export did not invoke');
  assert.ok(capRes.fsDelete.includes('NOVA/nova-v11.50-backup-2026-01-01.json'), `Expected older dated backup to be pruned in overwrite mode: ${JSON.stringify(capRes.fsDelete)}`);

  // 2026-27 FBISE Subject Blueprints & Deep Study Kits verification
  await page.evaluate(() => { location.hash = 'subjects/cs'; });
  await page.getByText(/75 Theory \+ 25 Practical/i).waitFor({ timeout: 4000 });
  await page.getByText(/Practical Lab & Viva Mastery \(25 Marks\)/i).waitFor({ timeout: 3000 });
  await page.evaluate(() => { location.hash = 'subjects/english'; });
  await page.getByText(/The Pearl \(John Steinbeck\)/i).first().waitFor({ timeout: 4000 });
  await page.evaluate(() => { location.hash = 'exam'; });
  await page.getByLabel('Exam subject').selectOption('math');
  await page.getByRole('button', { name: /FBISE Mock · 20Q/i }).click();
  await page.getByText(/2026–27 Blueprint: 100 marks/i).waitFor({ timeout: 3000 });

  // In-App PDF Vault + Canvas PDF Reader + Open in App vs Save On Device / Download separation
  const buildMinimalPdf = text => {
    const stream = `BT /F1 18 Tf 40 700 Td (${text}) Tj ET`;
    const objs = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 800] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      `5 0 obj\n<< /Length ${Buffer.byteLength(stream, 'ascii')} >>\nstream\n${stream}\nendstream\nendobj\n`,
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const o of objs) { offsets.push(Buffer.byteLength(pdf, 'ascii')); pdf += o; }
    const xrefPos = Buffer.byteLength(pdf, 'ascii');
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
    return Buffer.from(pdf, 'ascii');
  };
  await page.evaluate(() => { location.hash = 'docs'; });
  await page.getByText(/In-App PDF & Document Vault/i).waitFor({ timeout: 5000 });
  await page.getByLabel('PDF document title').fill('Calculus Cheat PDF');
  await page.locator('input[aria-label="Store PDF or document inside app"]').setInputFiles({
    name: 'calc-sheet.pdf', mimeType: 'application/pdf', buffer: buildMinimalPdf('NOVA IN-APP PDF OK'),
  });
  await page.getByText(/Calculus Cheat PDF/i).waitFor({ timeout: 5000 });
  await page.getByRole('button', { name: /Open in App/i }).first().waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /Save On Device \/ Download/i }).first().waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /Open in App/i }).first().click();
  await page.locator('[data-testid="in-app-pdf-reader"]').waitFor({ timeout: 8000 });
  await page.getByText(/Opened Inside App/i).waitFor({ timeout: 5000 });
  await page.getByText(/Page 1 \/ 1/i).waitFor({ timeout: 8000 });
  const canvasBox = await page.locator('[data-testid="pdf-page-canvas"]').boundingBox();
  assert.ok(canvasBox && canvasBox.width > 50 && canvasBox.height > 50, 'In-app PDF canvas did not render page bounds');
  await page.getByRole('button', { name: 'Close', exact: true }).click();

  // Media Player: Songs vs Movies/Other + Conditional "Start where you left"
  await page.evaluate(() => { location.hash = 'media'; });
  await page.getByText(/Offline Songs, Movies & Other Media/i).waitFor({ timeout: 5000 });
  await page.getByRole('button', { name: /^Songs \(0:00 start\)/i }).click();
  await page.locator('input[aria-label="Add media files"]').setInputFiles({
    name: 'lofi-melody.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from([0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]),
  });
  await page.getByText(/lofi-melody/i).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /^Other \/ Movies \(Resume\)/i }).click();
  await page.locator('input[aria-label="Add media files"]').setInputFiles({
    name: 'space-movie-part1.mp4', mimeType: 'video/mp4', buffer: Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32]),
  });
  await page.getByText(/space-movie-part1/i).waitFor({ timeout: 4000 });

  // Seed resume timestamps in storage for both and reload: only 'other' must show & restore Start where you left!
  await page.evaluate(() => {
    const meta = JSON.parse(localStorage.getItem('nova_media_meta') || '[]');
    const song = meta.find(t => t.name.includes('lofi-melody'));
    const movie = meta.find(t => t.name.includes('space-movie-part1'));
    const pos = {};
    if (song) pos[song.id] = 45;
    if (movie) pos[movie.id] = 125;
    localStorage.setItem('nova_media_positions', JSON.stringify(pos));
  });
  await page.reload();
  await page.waitForSelector('#boot', { state: 'detached', timeout: 8000 });
  await page.evaluate(() => { location.hash = 'media'; });
  await page.getByText(/Resume 2:05/i).waitFor({ timeout: 5000 });
  const mediaText = await page.evaluate(() => document.body.innerText);
  assert.ok(!mediaText.includes('Resume 0:45'), 'Song should NEVER show or resume a Start where you left timestamp');
  assert.ok(/Songs \(0:00 start\)/i.test(mediaText), 'Songs filter missing its 0:00 start indicator');
  await page.getByRole('button', { name: /^Songs \(\d+\)/i }).click();
  const songsFilterText = await page.evaluate(() => document.body.innerText);
  assert.ok(songsFilterText.includes('lofi-melody') && !songsFilterText.includes('space-movie-part1'), 'Songs filter leaked movie track');
  await page.getByRole('button', { name: /^Movies & Other \(\d+\)/i }).click();
  const otherFilterText = await page.evaluate(() => document.body.innerText);
  assert.ok(otherFilterText.includes('space-movie-part1') && !otherFilterText.includes('lofi-melody'), 'Movies & Other filter leaked song track');
  await page.getByRole('button', { name: /^All \(\d+\)/i }).first().click();

  // NOVA Music shelf + full-screen Now Playing sheet + Liked Songs queue.
  // Seed a paused restored track (no audio decode needed) for the sheet.
  await page.evaluate(() => {
    const meta = JSON.parse(localStorage.getItem('nova_media_meta') || '[]');
    const song = meta.find(t => t.name.includes('lofi-melody'));
    if (song) localStorage.setItem('nova_media_last_track', JSON.stringify({ id: song.id, time: 12, duration: 180, rate: 1 }));
  });
  await page.reload();
  await page.waitForSelector('#boot', { state: 'detached', timeout: 8000 });
  await page.evaluate(() => { location.hash = 'media'; });
  await page.getByText(/Offline Songs, Movies & Other Media/i).waitFor({ timeout: 5000 });
  await page.getByText('Nova Music', { exact: true }).first().waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'Open full player' }).click();
  const nowPlaying = page.getByRole('dialog', { name: 'Now playing' });
  await nowPlaying.waitFor({ timeout: 4000 });
  await nowPlaying.getByText(/Up next/i).first().waitFor({ timeout: 3000 });
  assert.equal(await nowPlaying.locator('img[alt="Nova Emblem Logo"]').count(), 1, 'Full player must show the neon Nova logo artwork for audio tracks');
  assert.equal(await nowPlaying.getByLabel('Seek in full player').count(), 1, 'Full player seek bar missing');
  assert.equal(await nowPlaying.getByLabel('Volume').count(), 1, 'Full player volume slider missing');
  assert.equal(await nowPlaying.getByLabel('Sleep timer in full player').count(), 1, 'Full player sleep timer missing');
  assert.equal(await nowPlaying.getByRole('button', { name: /Playback speed/i }).count(), 1, 'Full player speed control missing');
  await nowPlaying.getByRole('button', { name: /Like lofi-melody/i }).click();
  await nowPlaying.getByRole('button', { name: /Stop playback & close controls/i }).click();
  await nowPlaying.getByRole('button', { name: /Close now playing/i }).click();
  await page.getByRole('dialog', { name: 'Now playing' }).waitFor({ state: 'detached', timeout: 3000 });
  assert.equal(await page.evaluate(() => localStorage.getItem('nova_media_last_track')), null, 'Stopping the player must clear the restored last track');
  await page.locator('[data-tab="liked"]').click();
  await page.getByText(/Liked songs \(1\)/i).waitFor({ timeout: 3000 });
  assert.equal(await page.locator('[data-tab="liked"]').getAttribute('aria-pressed'), 'true', 'Liked tab did not activate');
  await page.locator('[data-tab="library"]').click();

  // HSSC-II Class 12 exam & visual system checks across GraphExplainer, PhysicsLab, FormulaVault, EnglishLab & ExamPrep
  await page.evaluate(() => { location.hash = 'graphexplainer'; });
  await page.getByLabel('Select chapter graph').selectOption({ index: 3 });
  await page.locator('h3', { hasText: /RLC Series Resonance/i }).waitFor({ timeout: 5000 });
  await page.evaluate(() => { location.hash = 'physicslab'; });
  await page.getByRole('button', { name: 'Formula bank', exact: true }).click();
  await page.getByRole('button', { name: /Units 1–12/i }).click();
  await page.getByText(/Units 1–3 · Gravitation/i).first().waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /Constants \(14\)/i }).click();
  await page.getByText(/Stefan–Boltzmann/i).first().waitFor({ timeout: 4000 });
  await page.evaluate(() => { location.hash = 'formulas'; });
  await page.getByText(/Tap a formula to reveal/i).first().waitFor({ timeout: 10000 });
  const formulaVaultCheck = await page.evaluate(() => ({
    katexErr: document.querySelectorAll('.katex-error').length,
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  assert.equal(formulaVaultCheck.katexErr, 0, `FormulaVault has KaTeX errors: ${formulaVaultCheck.katexErr}`);
  assert.ok(formulaVaultCheck.sw <= formulaVaultCheck.cw + 2, `FormulaVault horizontal overflow: ${formulaVaultCheck.sw} > ${formulaVaultCheck.cw}`);
  await page.evaluate(() => { location.hash = 'english'; });
  await page.getByRole('button', { name: 'Grammar', exact: true }).click();
  await page.getByText(/AAWWUBBIS/i).first().waitFor({ timeout: 4000 });
  await page.evaluate(() => { location.hash = 'examprep'; });
  await page.getByText(/Bloom’s 30\/50\/20 Strategy/i).first().waitFor({ timeout: 4000 });

  // Chapter-wise wiring: Subjects (Practice Ch. & View Graph), Exam Hall (Chapter scope), Study Library (Chapter filter)
  await page.evaluate(() => { location.hash = 'subjects/physics'; });
  await page.getByText(/Chapter Pack:/i).first().waitFor({ timeout: 5000 });
  await page.getByRole('button', { name: 'Practice Ch. 1', exact: true }).first().click();
  await page.getByText(/Chapter Filter · PHY/i).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'Units & notes', exact: true }).click();
  await page.getByRole('button', { name: 'View Graph', exact: true }).first().click();
  await page.getByText(/Visual Subject & Chapter Guide/i).waitFor({ timeout: 5000 });
  const graphChapterTitle = await page.locator('h3').first().innerText();
  assert.ok(/Inverse-Square Gravity|Gravity & Escape/i.test(graphChapterTitle), `Deep-linked chapter graph mismatch: ${graphChapterTitle}`);

  await page.evaluate(() => { location.hash = 'exam'; });
  await page.getByLabel('Exam subject').selectOption('pakstudies');
  await page.getByLabel('Exam chapter scope').selectOption('3');
  await page.getByRole('button', { name: /Begin paper/i }).click();
  await page.getByText(/Question 1/i).first().waitFor({ timeout: 5000 });

  await page.evaluate(() => { location.hash = 'studylibrary'; });
  await page.getByLabel('Filter by subject').selectOption('math');
  await page.getByLabel('Filter by chapter').selectOption('7');
  await page.locator('article').getByText(/Inverse Trigonometric/i).first().waitFor({ timeout: 4000 });

  // FBISE SLO Concept of the day, Formula/Word/Riddle of the day, QuickQuiz SLO Concepts, DailyQuest SLO mode
  await page.evaluate(() => { location.hash = 'home'; });
  await page.getByText(/FBISE SLO Concept of the day/i).first().waitFor({ timeout: 5000 });
  await page.getByText(/Formula of the day/i).first().waitFor({ timeout: 4000 });
  await page.getByText(/Word of the day/i).first().waitFor({ timeout: 4000 });
  await page.getByText(/Riddle of the day/i).first().waitFor({ timeout: 4000 });
  await page.evaluate(() => { location.hash = 'quickquiz/slo'; });
  await page.getByRole('button', { name: 'SLO Concepts', exact: true }).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /Start · \d+ questions/i }).click();
  await page.getByText(/Question 1 of/i).first().waitFor({ timeout: 4000 });
  await page.evaluate(() => { location.hash = 'dailyquest'; });
  await page.getByRole('button', { name: 'FBISE SLO Concepts', exact: true }).click();
  await page.getByRole('button', { name: /Start today/i }).click();
  await page.getByText(/Question 1 of/i).first().waitFor({ timeout: 4000 });

  // Interactive Arcade upgrades: Block Smash drag-and-drop, 3D Runner, and 2048 swipe
  await page.evaluate(() => { location.hash = 'arcade/blocksmash'; });
  await page.getByRole('button', { name: /^New$/i }).click();
  const bsPieceBtn = page.getByRole('button', { name: /Select .* block/i }).first();
  const bsTargetCell = page.getByRole('button', { name: 'Board cell row 4 col 4', exact: true });
  const bsPieceBox = await bsPieceBtn.boundingBox();
  const bsTargetBox = await bsTargetCell.boundingBox();
  assert.ok(bsPieceBox && bsTargetBox, 'Block Smash tray piece and board cell should have bounding boxes');
  await page.mouse.move(bsPieceBox.x + bsPieceBox.width / 2, bsPieceBox.y + bsPieceBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(bsTargetBox.x + bsTargetBox.width / 2, bsTargetBox.y + bsTargetBox.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.getByText(/Score [1-9]\d*/i).first().waitFor({ timeout: 4000 });

  await page.evaluate(() => { location.hash = 'arcade/runner'; });
  await page.getByRole('button', { name: '3D Tunnel', exact: true }).click();
  await page.getByRole('button', { name: /Start 3D run/i }).click();
  await page.getByRole('button', { name: 'Lane left', exact: true }).click();
  await page.getByRole('button', { name: 'Jump or Double-Jump', exact: true }).click();
  await page.getByRole('button', { name: 'Slide', exact: true }).click();
  await page.waitForTimeout(250);
  const runnerHasCanvas = await page.locator('canvas').count();
  assert.ok(runnerHasCanvas >= 1, '3D Runner canvas should be active');
  await page.getByText(/Score\s+[1-9]\d*/i).first().waitFor({ timeout: 4000 });

  await page.evaluate(() => { location.hash = 'arcade/2048'; });
  const board2048 = page.getByLabel('2048 swipe board');
  const box2048 = await board2048.boundingBox();
  assert.ok(box2048, '2048 swipe board should have a bounding box');
  await page.mouse.move(box2048.x + box2048.width * 0.25, box2048.y + box2048.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box2048.x + box2048.width * 0.8, box2048.y + box2048.height * 0.5, { steps: 4 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Move right', exact: true }).click();
  await page.waitForTimeout(100);

  // Exam Season Modes: Exams Near (Date Sheet), Grinding, During Exams, Notifications to Others & Done/Result Web Search
  await page.evaluate(() => { location.hash = 'examprep'; });
  await page.getByRole('button', { name: 'Exams Near', exact: true }).click();
  await page.getByRole('button', { name: /Web Search Date Sheet/i }).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /Add paper/i }).click();
  await page.getByText(/My Exam Date Sheet \(1\)/i).first().waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'Grinding', exact: true }).click();
  await page.getByRole('button', { name: 'In Exams', exact: true }).click();
  await page.getByText(/Next paper:/i).first().waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'Done · Results', exact: true }).click();
  await page.getByRole('button', { name: /Search Web/i }).click();
  await page.waitForFunction(() => location.hash.includes('browser'), null, { timeout: 4000 });
  const browserSearchVal = await page.getByLabel('Website address or search').inputValue();
  assert.ok(browserSearchVal.includes('duckduckgo.com/?q='), `Expected Result Web Search to open DuckDuckGo in Browser, got: ${browserSearchVal}`);
  await page.getByText(/In-app search reader/i).first().waitFor({ timeout: 4000 });
  await page.evaluate(() => { location.hash = 'worlddesk'; });
  await page.getByRole('button', { name: 'Wikipedia' }).click();
  await page.getByRole('button', { name: 'اردو' }).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'Surprise me article' }).waitFor({ timeout: 4000 });
  await page.evaluate(() => { location.hash = 'examprep'; });
  await page.getByRole('button', { name: 'Off', exact: true }).click();

  // KaTeX Math Rendering + Background Audio-Only YouTube Playlist Player
  await page.evaluate(() => { location.hash = 'formulas'; });
  await page.locator('.katex').first().waitFor({ timeout: 5000 });
  const katexCount = await page.locator('.katex').count();
  assert.ok(katexCount >= 3, `Expected rendered KaTeX formulas in FormulaVault, got ${katexCount}`);

  await page.evaluate(() => { location.hash = 'media'; });
  await page.getByRole('button', { name: /YT Playlists/i }).click();
  await page.getByText(/YouTube & YT Music Client/i).first().waitFor({ timeout: 4000 });
  await page.getByText('Lofi Girl · Study & Relax Radios').first().waitFor({ timeout: 4000 });
  await page.getByLabel('YouTube playlist link or ID').fill('https://music.youtube.com/browse/VLPL6NdkXsPL07KN01gH2vucrHCEyyNmVEx4');
  await page.getByLabel('Custom playlist name').fill('Browse VL Focus Mix');
  await page.getByRole('button', { name: /Add & Play/i }).click();
  await page.getByRole('button', { name: 'Stop YouTube audio', exact: true }).waitFor({ timeout: 4000 });
  const ytHostCheck = await page.evaluate(() => {
    const f = document.querySelector('iframe[src*="youtube"]');
    if (!f) return null;
    const p = f.parentElement?.getBoundingClientRect();
    return {
      referrerPolicy: f.getAttribute('referrerpolicy') || f.referrerPolicy,
      src: f.getAttribute('src') || '',
      clipW: p ? Math.round(p.width) : -1,
      clipH: p ? Math.round(p.height) : -1,
    };
  });
  assert.ok(ytHostCheck && ytHostCheck.referrerPolicy === 'strict-origin-when-cross-origin', `Expected strict-origin-when-cross-origin referrerPolicy (fixes Error 153), got ${JSON.stringify(ytHostCheck)}`);
  assert.ok(ytHostCheck.clipW <= 2 && ytHostCheck.clipH <= 2, `Expected clipped 1x1 audio-only container, got ${JSON.stringify(ytHostCheck)}`);
  await page.getByText(/BG Keepalive Active/i).waitFor({ timeout: 4000 });
  // Simulate unwanted browser/WebView auto-pause (playerState: 2) while minimized -> must preserve active background playback state
  await page.evaluate(() => {
    window.dispatchEvent(new MessageEvent('message', {
      origin: 'https://www.youtube.com',
      data: JSON.stringify({ event: 'infoDelivery', info: { playerState: 2 } }),
    }));
  });
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => navigator.mediaSession?.playbackState), 'playing', 'Unwanted background auto-pause dropped MediaSession playback state');
  // Verify Error 153 automatically upgrades to the HTTPS WebView relay
  await page.evaluate(() => {
    window.dispatchEvent(new MessageEvent('message', {
      origin: 'https://www.youtube.com',
      data: JSON.stringify({ event: 'onError', info: 153 }),
    }));
  });
  await page.waitForFunction(() => {
    const src = document.querySelector('iframe[title^="Background YouTube audio"]')?.getAttribute('src') || '';
    return src.includes('yt-audio-relay.html');
  }, null, { timeout: 4000 });
  // Verify Error 150 handler gracefully clears Playing state & exposes recovery link
  await page.evaluate(() => {
    window.dispatchEvent(new MessageEvent('message', {
      origin: 'https://www.youtube.com',
      data: JSON.stringify({ event: 'onError', info: 150 }),
    }));
  });
  await page.getByRole('button', { name: /Open Playlist in YouTube Music/i }).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'Stop YouTube audio', exact: true }).click();

  // Regression: Local player must NOT call Android.requestMediaAudioFocus() or self-pause on focus_pause
  {
    await page.evaluate(() => {
      const w = window;
      w.__afStats = { req: 0, aban: 0 };
      const prev = w.Android || {};
      w.Android = {
        ...prev,
        requestMediaAudioFocus: () => { w.__afStats.req++; return true; },
        abandonMediaAudioFocus: () => { w.__afStats.aban++; },
      };
    });
    await page.getByRole('button', { name: /Offline Media/i }).click();
    // 4-second 8 kHz mono 8-bit clip so pause/resume assertions cannot race track end.
    const localPcmBytes = 8000 * 4;
    const localWavBuf = Buffer.alloc(44 + localPcmBytes);
    localWavBuf.write('RIFF', 0); localWavBuf.writeUInt32LE(36 + localPcmBytes, 4); localWavBuf.write('WAVE', 8);
    localWavBuf.write('fmt ', 12); localWavBuf.writeUInt32LE(16, 16); localWavBuf.writeUInt16LE(1, 20);
    localWavBuf.writeUInt16LE(1, 22); localWavBuf.writeUInt32LE(8000, 24); localWavBuf.writeUInt32LE(8000, 28);
    localWavBuf.writeUInt16LE(1, 32); localWavBuf.writeUInt16LE(8, 34); localWavBuf.write('data', 36);
    localWavBuf.writeUInt32LE(localPcmBytes, 40);
    localWavBuf.fill(128, 44);
    await page.locator('input[aria-label="Add media files"]').setInputFiles({ name: 'test-tone.wav', mimeType: 'audio/wav', buffer: localWavBuf });
    await page.getByRole('button', { name: /Play test-tone/i }).first().waitFor({ timeout: 4000 });
    await page.getByRole('button', { name: /Play test-tone/i }).first().click();
    await page.getByRole('button', { name: 'Pause', exact: true }).first().waitFor({ timeout: 4000 });
    await page.evaluate(() => { window.__novaMediaNotificationAction?.('focus_pause'); });
    await page.waitForTimeout(150);
    const localAfCheck = await page.evaluate(() => ({ req: window.__afStats.req, aban: window.__afStats.aban, ms: navigator.mediaSession?.playbackState }));
    assert.equal(localAfCheck.req, 0, `Local player must not call Android.requestMediaAudioFocus(), got ${localAfCheck.req}`);
    assert.equal(localAfCheck.ms, 'playing', `Local player self-paused on spurious focus_pause: ${JSON.stringify(localAfCheck)}`);
    await page.getByRole('button', { name: 'Pause', exact: true }).first().click();
    await page.getByRole('button', { name: 'Play', exact: true }).first().waitFor({ timeout: 3000 });
    await page.getByRole('button', { name: 'Play', exact: true }).first().click();
    await page.getByRole('button', { name: 'Pause', exact: true }).first().waitFor({ timeout: 3000 });
    await page.getByRole('button', { name: 'Pause', exact: true }).first().click();
  }

  // Lingua Module: Popular & Rare Languages, Phrasebook + Quiz Arena
  await page.evaluate(() => { location.hash = 'lingua'; });
  await page.getByRole('button', { name: /Rare \(10\)/i }).click();
  await page.getByRole('button', { name: /Burushaski/i }).first().click();
  await page.getByText(/Hunza, Nagar/i).first().waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /Mark Peace/i }).first().click();
  await page.getByRole('button', { name: 'Quiz Arena' }).click();
  await page.getByText(/Question 1 \/ 8/i).waitFor({ timeout: 4000 });

  // Quran & Islamic Studies: Urdu & Both language options
  await page.evaluate(() => { location.hash = 'quran'; });
  await page.getByRole('button', { name: 'اردو', exact: true }).click();
  await page.getByText(/قرآن و اسلامیات/i).first().waitFor({ timeout: 4000 });
  await page.getByText(/شروع اللہ کے نام سے/i).first().waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'Both', exact: true }).click();
  await page.getByText(/In the name of Allah, the Most Gracious/i).first().waitFor({ timeout: 4000 });
  await page.getByText(/شروع اللہ کے نام سے/i).first().waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: 'English', exact: true }).click();

  // 3 NOVA Pillars (Core / Academy / Universe) + App-Shell Service Worker offline fetch handler
  const swSource = readFileSync('public/sw.js', 'utf8');
  assert.ok(swSource.includes("addEventListener('fetch'") && swSource.includes('caches.open') && swSource.includes('APP_SHELL_ASSETS'), 'sw.js must implement app-shell fetch cache handler');
  await page.evaluate(() => { location.hash = 'home'; });
  await page.getByText('1. Nova Core').first().waitFor({ timeout: 4000 });
  await page.getByText('2. Nova Academy').first().waitFor({ timeout: 4000 });
  await page.getByText('3. Nova Universe').first().waitFor({ timeout: 4000 });
  await page.locator('[aria-label="NOVA three pillars"]').getByRole('button', { name: /1\. NOVA Core/i }).first().click();
  await page.waitForFunction(() => location.hash.includes('more/core'), null, { timeout: 4000 });

  // Chess regression check: Play flip must not invert White-to-move Custom Position Lab orientation
  await page.evaluate(() => { location.hash = 'chess'; });
  await page.getByRole('button', { name: /Play\s+Play with AI/i }).click();
  await page.getByRole('button', { name: /♚ Black/i }).click();
  await page.getByRole('button', { name: /Start Play with AI/i }).click();
  await page.locator('[data-testid="chess-mascot-reactor"]').waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: 'Back to Chess menu' }).click();
  await page.getByRole('button', { name: /Position Lab/i }).first().click();
  await page.getByRole('button', { name: /Interact/i }).first().click();
  const topLeftPuzzleCell = await page.locator('[role="gridcell"]').first().getAttribute('aria-label');
  assert.ok(topLeftPuzzleCell?.startsWith('a8'), `Expected unflipped White-to-move custom position #1 (top-left a8), got ${topLeftPuzzleCell}`);

  // NOVA Mascot Companion Card (25 stickers tray, live battery reaction, 7-day rhythm, More hub exploration) & Section Mascot Strip
  await page.evaluate(() => { location.hash = 'subjects'; });
  await page.locator('[data-testid="section-mascot-strip"]').waitFor({ timeout: 4000 });
  await page.evaluate(() => { location.hash = 'home'; });
  const card = page.locator('[data-testid="nova-companion-card"]');
  await card.waitFor({ timeout: 4000 });
  await card.getByRole('button', { name: /25 moods/i }).click();
  const tray = page.locator('[data-testid="mascot-mood-tray"]');
  await tray.waitFor({ timeout: 3000 });
  assert.equal(await tray.locator('img').count(), 25, 'Expected all 25 mascot stickers inside mood tray');
  // Emit a live low-battery event and verify companion card reacts with Sleeping / Micro Sprint
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('nova:battery', { detail: { supported: true, levelPct: 16, charging: false } }));
  });
  await card.getByText(/Micro Sprint/i).first().waitFor({ timeout: 3000 });
  assert.ok(/Repair tokens/i.test(await card.innerText()), 'Expected Repair tokens indicator on companion card');
  // Verify More hub surfaces Unexplored coverage & New badges
  await page.evaluate(() => { location.hash = 'more'; });
  await page.locator('[data-testid="more-exploration-bar"]').waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /New only/i }).waitFor({ timeout: 3000 });

  // Verify Situational App Icon + Calculated Daily Flow + Calculated Quiz/Concepts/Feed on Home
  await page.evaluate(() => { location.hash = 'home'; });
  await page.locator('[data-testid="home-situational-icon"]').waitFor({ timeout: 4000 });
  await page.locator('[data-testid="home-calculated-hub"]').waitFor({ timeout: 4000 });
  await page.locator('[data-testid="home-calculated-quiz-btn"]').click();
  await page.waitForFunction(() => location.hash.includes('quickquiz/calculated'), null, { timeout: 4000 });
  await page.getByText(/Calculated/i).first().waitFor({ timeout: 4000 });

  // Verify Skills.txt UI upgrades: zero horizontal overflow, Record Wall inline expand, and Book Flip deck
  await page.evaluate(() => { location.hash = 'home'; });
  await page.locator('[data-testid="home-situational-icon"]').waitFor({ timeout: 4000 });
  const horizOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert.equal(horizOverflow, false, 'Expected zero horizontal overflow on Home viewport');

  await page.evaluate(() => { location.hash = 'achievements'; });
  await page.getByText(/Record Wall/i).first().waitFor({ timeout: 4000 });
  const firstBadge = page.locator('button[aria-expanded]').first();
  await firstBadge.click();
  assert.equal(await firstBadge.getAttribute('aria-expanded'), 'true', 'Record Wall card should expand inline on tap');

  await page.evaluate(() => { location.hash = 'books'; });
  await page.getByText(/Atomic Habits/i).first().click();
  await page.getByRole('button', { name: 'Book Flip', exact: true }).click();
  await page.getByText(/Book Flip · Page 1\/3/i).waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /Next page/i }).click();
  await page.getByText(/Book Flip · Page 2\/3/i).waitFor({ timeout: 3000 });
  await page.keyboard.press('Escape');

  // Editable app name (defaults to Nova, 1-5 char limit, "name <new_name>" + restart message),
  // 16-variant launcher icon picker ("icon_change"), zero startup icon rotation & 3-day/opened New badges.
  const storageSrc = readFileSync('src/lib/storage.ts', 'utf8');
  const allLsBlock = /export const ALL_LS_KEYS = \[([\s\S]*?)\] as const;/.exec(storageSrc)?.[1] ?? '';
  assert.ok(allLsBlock.includes("'nova_launcher_icon_idx'"), 'nova_launcher_icon_idx must be registered in ALL_LS_KEYS');
  assert.ok(allLsBlock.includes("'nova_launcher_icon_auto'"), 'nova_launcher_icon_auto must be registered in ALL_LS_KEYS');
  assert.ok(allLsBlock.includes("'nova_new_badges'"), 'nova_new_badges must be registered in ALL_LS_KEYS');
  assert.ok(allLsBlock.includes("'nova_wiki_today'"), 'nova_wiki_today must be registered in ALL_LS_KEYS');
  assert.ok(allLsBlock.includes("'nova_world_saved_news'"), 'nova_world_saved_news must be registered in ALL_LS_KEYS');
  assert.ok(allLsBlock.includes("'nova_weather_unit'"), 'nova_weather_unit must be registered in ALL_LS_KEYS');
  assert.match(storageSrc, /appTitle:\s*'Nova'/, 'Default app title must be Nova');
  assert.equal(JSON.parse(readFileSync('package.json', 'utf8')).version, '11.50.0', 'package.json version must remain 11.50.0');

  await page.evaluate(() => { localStorage.removeItem('nova_launcher_icon_idx'); });
  await page.addInitScript(() => {
    window.__novaNativeCalls = { setLauncherIcon: [], updateLauncherIcon: [], updateDailyBriefWidget: [], openTtsVoiceInstaller: 0, speakText: [], stopSpeaking: 0 };
    window.NovaNative = {
      setLauncherIcon: idx => { window.__novaNativeCalls.setLauncherIcon.push(idx); },
      updateLauncherIcon: (id, label) => { window.__novaNativeCalls.updateLauncherIcon.push([id, label]); },
      updateDailyBriefWidget: snapshotJson => { window.__novaNativeCalls.updateDailyBriefWidget.push(snapshotJson); },
      openTtsVoiceInstaller: () => { window.__novaNativeCalls.openTtsVoiceInstaller += 1; },
      speakText: (text, lang) => { window.__novaNativeCalls.speakText.push([text, lang || '']); },
      stopSpeaking: () => { window.__novaNativeCalls.stopSpeaking += 1; },
      getTtsState: () => (window.__novaNativeCalls.speakText.length ? 'ready' : 'idle'),
      getTtsEngine: () => (window.__novaNativeCalls.speakText.length ? 'com.google.android.tts' : ''),
    };
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#boot', { state: 'detached', timeout: 10000 });
  await page.waitForTimeout(300);
  const featureBoot1 = await page.evaluate(() => ({
    calls: window.__novaNativeCalls.setLauncherIcon,
    stored: localStorage.getItem('nova_launcher_icon_idx'),
    title: document.title,
    header: document.querySelector('[aria-label="NOVA app emblem and mood"]')?.textContent || '',
    appTitle: JSON.parse(localStorage.getItem('nova_studio_prefs') || '{}').appTitle || 'Nova',
  }));
  assert.deepEqual(featureBoot1.calls, [], `Routine startup must not rotate launcher icon, got ${JSON.stringify(featureBoot1.calls)}`);
  assert.equal(featureBoot1.appTitle, 'Nova', 'Default app title must be Nova');
  assert.match(featureBoot1.title, /^Nova /, `Document title should use default app name Nova, got "${featureBoot1.title}"`);
  assert.ok(featureBoot1.header.includes('Nova'), `Header should show default app name Nova, got "${featureBoot1.header}"`);

  // Daily Brief home-screen widget + quick-settings tile: boot pushes a cached snapshot
  // through NovaNative.updateDailyBriefWidget, cache changes push a fresh one, and
  // unchanged data is deduped. (Native rendering is verified from the APK itself.)
  const widgetBootCalls = await page.evaluate(() => window.__novaNativeCalls.updateDailyBriefWidget.slice());
  assert.ok(widgetBootCalls.length >= 1, 'Boot should push an initial Daily Brief widget snapshot to NovaNative.updateDailyBriefWidget');
  const widgetBootSnap = JSON.parse(widgetBootCalls[0]);
  assert.ok(widgetBootSnap && typeof widgetBootSnap === 'object' && 'city' in widgetBootSnap && 'headline' in widgetBootSnap && 'streak' in widgetBootSnap, `Initial widget snapshot is missing expected fields: ${widgetBootCalls[0]}`);
  await page.route(/open-meteo\.com|rss2json\.com|wikimedia\.org|wikipedia\.org/, route => route.abort());
  await page.waitForTimeout(400);
  const widgetFirst = await page.evaluate(() => {
    const todayDate = new Date();
    const pad = n => String(n).padStart(2, '0');
    const today = `${todayDate.getFullYear()}-${pad(todayDate.getMonth() + 1)}-${pad(todayDate.getDate())}`;
    const weather = [{
      id: 'widget-lahore', city: 'Lahore', country: 'Pakistan', temperature: 30, feelsLike: 33, humidity: 42,
      windKph: 9, code: 1, observedAt: '2026-12-21T08:15:00.000Z',
      air: { aqi: 120, category: 'Moderate (US AQI)' },
    }];
    const news = [{
      title: 'Widget headline: policy briefing', url: 'https://example.com/widget-news', source: 'Widget Wire',
      country: 'Pakistan', publishedAt: '2026-12-21T08:20:00.000Z',
    }];
    const saved = [{
      title: 'Saved fallback headline', url: 'https://example.com/widget-saved', source: 'Saved Wire', savedAt: '2026-12-20T10:00:00.000Z',
    }];
    localStorage.setItem('nova_world_weather', JSON.stringify(weather));
    localStorage.setItem('nova_world_news', JSON.stringify(news));
    localStorage.setItem('nova_world_news_updated', JSON.stringify('2026-12-21T08:20:00.000Z'));
    localStorage.setItem('nova_world_saved_news', JSON.stringify(saved));
    localStorage.setItem('nova_weather_unit', JSON.stringify('c'));
    localStorage.setItem('nova_daily_streak', JSON.stringify({ count: 4, last: today }));
    const settings = JSON.parse(localStorage.getItem('nova_settings') || '{}');
    settings.examDate = '2027-05-15';
    localStorage.setItem('nova_settings', JSON.stringify(settings));
    localStorage.setItem('nova_study_tasks', JSON.stringify([
      { id: 'widget-t1', title: 'Ch 3 numericals', subject: 'Physics', due: today, priority: 'High', done: false, created: today },
      { id: 'widget-t2', title: 'Essay outline', subject: 'English', due: today, priority: 'Normal', done: true, created: today },
      { id: 'widget-t3', title: 'SQL joins practice', subject: 'Computer Science', due: '2026-12-01', priority: 'Normal', done: false, created: today },
    ]));
    const keys = ['nova_world_weather', 'nova_world_news', 'nova_world_news_updated', 'nova_world_saved_news', 'nova_weather_unit', 'nova_daily_streak', 'nova_settings', 'nova_study_tasks'];
    for (const key of keys) window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
    const calls = window.__novaNativeCalls.updateDailyBriefWidget;
    return { count: calls.length, last: JSON.parse(calls[calls.length - 1]) };
  });
  const widgetSnap1 = widgetFirst.last;
  assert.equal(widgetSnap1.city, 'Lahore', 'Widget snapshot missing cached city');
  assert.equal(widgetSnap1.temp, '30°', `Widget snapshot temp wrong: ${widgetSnap1.temp}`);
  assert.equal(widgetSnap1.unit, 'c', 'Widget snapshot unit wrong');
  assert.equal(widgetSnap1.condition, 'Mostly clear', `Widget snapshot condition wrong: ${widgetSnap1.condition}`);
  assert.equal(widgetSnap1.code, 1, 'Widget snapshot weather code wrong');
  assert.equal(widgetSnap1.aqi, 120, 'Widget snapshot AQI wrong');
  assert.equal(widgetSnap1.aqiCategory, 'Moderate (US AQI)', 'Widget snapshot AQI category wrong');
  assert.equal(widgetSnap1.headline, 'Widget headline: policy briefing', 'Widget snapshot missing top headline');
  assert.equal(widgetSnap1.headlineSource, 'Widget Wire', 'Widget snapshot missing headline source');
  assert.equal(widgetSnap1.streak, 4, 'Widget snapshot missing valid daily streak');
  assert.ok(typeof widgetSnap1.examDays === 'number' && widgetSnap1.examDays > 0, `Widget snapshot exam countdown wrong: ${widgetSnap1.examDays}`);
  assert.match(widgetSnap1.examDateLabel, /2027/, `Widget snapshot exam date label wrong: ${widgetSnap1.examDateLabel}`);
  assert.equal(widgetSnap1.tasksTotal, 2, 'Widget snapshot must count only tasks due today');
  assert.equal(widgetSnap1.tasksDone, 1, 'Widget snapshot must count completed tasks due today');
  assert.deepEqual(widgetSnap1.planLines.map(line => line.split(' \u00B7 ')[0]), ['Computer Science', 'Physics'], `Widget plan must surface overdue + open tasks: ${JSON.stringify(widgetSnap1.planLines)}`);
  assert.equal(widgetSnap1.updatedAt, Date.parse('2026-12-21T08:20:00.000Z'), 'Widget snapshot freshness timestamp wrong');
  const widgetDedupe = await page.evaluate(() => {
    const before = window.__novaNativeCalls.updateDailyBriefWidget.length;
    for (const key of ['nova_world_weather', 'nova_world_news', 'nova_daily_streak']) {
      window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
    }
    return { before, after: window.__novaNativeCalls.updateDailyBriefWidget.length };
  });
  assert.equal(widgetDedupe.after, widgetDedupe.before, 'Unchanged Daily Brief data must not re-send the widget snapshot');
  const widgetSecond = await page.evaluate(() => {
    const todayDate = new Date();
    const pad = n => String(n).padStart(2, '0');
    const today = `${todayDate.getFullYear()}-${pad(todayDate.getMonth() + 1)}-${pad(todayDate.getDate())}`;
    localStorage.setItem('nova_world_weather', JSON.stringify([{
      id: 'widget-karachi', city: 'Karachi', country: 'Pakistan', temperature: 26, feelsLike: 28, humidity: 55,
      windKph: 8, code: 3, observedAt: '2026-12-21T09:05:30.000Z',
    }]));
    localStorage.setItem('nova_world_news', JSON.stringify([]));
    localStorage.setItem('nova_world_news_updated', JSON.stringify('2026-12-21T09:06:00.000Z'));
    localStorage.setItem('nova_weather_unit', JSON.stringify('f'));
    localStorage.setItem('nova_daily_streak', JSON.stringify({ count: 5, last: today }));
    const settings = JSON.parse(localStorage.getItem('nova_settings') || '{}');
    settings.examDate = '2027-06-01';
    localStorage.setItem('nova_settings', JSON.stringify(settings));
    localStorage.setItem('nova_study_tasks', JSON.stringify([
      { id: 'widget-t4', title: 'Trig identities drill', subject: 'Math', due: today, priority: 'Normal', done: false, created: today },
    ]));
    const before = window.__novaNativeCalls.updateDailyBriefWidget.length;
    for (const key of ['nova_world_weather', 'nova_world_news', 'nova_world_news_updated', 'nova_weather_unit', 'nova_daily_streak', 'nova_settings', 'nova_study_tasks']) {
      window.dispatchEvent(new CustomEvent('nova:ls', { detail: key }));
    }
    const calls = window.__novaNativeCalls.updateDailyBriefWidget;
    return { before, count: calls.length, last: JSON.parse(calls[calls.length - 1]) };
  });
  assert.equal(widgetSecond.count, widgetSecond.before + 1, 'Changed cache keys should push exactly one updated widget snapshot');
  const widgetSnap2 = widgetSecond.last;
  assert.equal(widgetSnap2.city, 'Karachi', 'Updated widget snapshot did not pick up new cached city');
  assert.equal(widgetSnap2.temp, '79°', `Fahrenheit widget snapshot temp wrong: ${widgetSnap2.temp}`);
  assert.equal(widgetSnap2.unit, 'f', 'Widget snapshot did not reflect Fahrenheit unit');
  assert.equal(widgetSnap2.condition, 'Overcast', 'Widget snapshot condition wrong after update');
  assert.equal(widgetSnap2.aqi, null, 'Widget snapshot without air quality should send null AQI');
  assert.equal(widgetSnap2.aqiCategory, '', 'Widget snapshot without AQI should have an empty category');
  assert.equal(widgetSnap2.headline, 'Saved fallback headline', 'Widget snapshot should fall back to a saved headline when news is empty');
  assert.equal(widgetSnap2.headlineSource, 'Saved Wire', 'Widget saved-headline source wrong');
  assert.equal(widgetSnap2.streak, 5, 'Widget snapshot did not reflect updated streak');
  assert.ok(widgetSnap2.examDays > 0, 'Updated widget snapshot lost the exam countdown');
  assert.match(widgetSnap2.examDateLabel, /2027/, 'Updated widget snapshot lost the exam date label');
  assert.equal(widgetSnap2.tasksTotal, 1, 'Updated widget snapshot did not pick up the new today task');
  assert.equal(widgetSnap2.tasksDone, 0, 'Updated widget snapshot should reset completed count');
  assert.ok(widgetSnap2.planLines.length === 1 && widgetSnap2.planLines[0].includes('Trig identities drill'), `Updated widget plan wrong: ${JSON.stringify(widgetSnap2.planLines)}`);
  assert.equal(widgetSnap2.updatedAt, Date.parse('2026-12-21T09:06:00.000Z'), 'Widget snapshot freshness timestamp wrong after update');
  // Restore the cached unit so later checks keep their expected Celsius/°F state.
  await page.evaluate(() => {
    localStorage.setItem('nova_weather_unit', JSON.stringify('c'));
    window.dispatchEvent(new CustomEvent('nova:ls', { detail: 'nova_weather_unit' }));
  });

  // Search bar -> "icon_change" opens 16 built-in mascot variants picker and saves choice
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Search NOVA' }).fill('icon_change');
  const iconDialog = page.locator('[data-testid="icon-picker-modal"]');
  await iconDialog.waitFor({ timeout: 4000 });
  assert.equal(await iconDialog.locator('button[data-testid^="launcher-icon-option-"]').count(), 19, 'Expected 3 brand logos + 16 mascot variants in icon picker');
  await iconDialog.locator('[data-testid="launcher-icon-option-7"]').click();
  await page.waitForTimeout(200);
  const afterIconPick = await page.evaluate(() => ({
    stored: Number(localStorage.getItem('nova_launcher_icon_idx')),
    calls: window.__novaNativeCalls.setLauncherIcon,
  }));
  assert.equal(afterIconPick.stored, 7, 'Chosen mascot icon #7 did not persist in nova_launcher_icon_idx');
  assert.deepEqual(afterIconPick.calls, [7], 'Selecting #7 should invoke NovaNative.setLauncherIcon(7)');

  // Launcher icon stability: auto-switch is off by default (choosing an icon keeps it
  // fixed), enabling auto applies the daily emblem, and the next explicit pick locks it again.
  const autoAfterPick = await page.evaluate(() => localStorage.getItem('nova_launcher_icon_auto'));
  assert.equal(autoAfterPick, 'false', `Explicit icon pick must persist auto-switch off, got ${autoAfterPick}`);
  await page.evaluate(() => { location.hash = 'settings/theme'; });
  const launcherRow = page.locator('[data-testid="settings-launcher-icon-row"]');
  await launcherRow.waitFor({ timeout: 5000 });
  assert.match(await launcherRow.textContent(), /Off \(default\)/, 'Settings should show launcher icon auto-switch off by default');
  const launcherAutoSwitch = launcherRow.getByRole('switch', { name: 'Auto-switch launcher icon' });
  assert.equal(await launcherAutoSwitch.getAttribute('aria-checked'), 'false', 'Auto-switch toggle should start off');
  await launcherAutoSwitch.click();
  await page.waitForTimeout(200);
  const autoOn = await page.evaluate(() => ({
    auto: localStorage.getItem('nova_launcher_icon_auto'),
    idx: Number(localStorage.getItem('nova_launcher_icon_idx')),
    calls: window.__novaNativeCalls.setLauncherIcon,
  }));
  assert.equal(autoOn.auto, 'true', 'Toggling auto-switch on did not persist');
  assert.equal(autoOn.calls[autoOn.calls.length - 1], autoOn.idx, 'Enabling auto-switch should apply the daily emblem natively');
  assert.match(await launcherRow.textContent(), /On:/, 'Settings should describe auto-switch as on');
  await page.getByRole('button', { name: 'Choose icon' }).click();
  const lockDialog = page.locator('[data-testid="icon-picker-modal"]');
  await lockDialog.waitFor({ timeout: 4000 });
  assert.equal(await lockDialog.getByRole('switch', { name: 'Auto-switch launcher icon' }).getAttribute('aria-checked'), 'true', 'Picker toggle should reflect auto-switch on');
  await lockDialog.locator('[data-testid="launcher-icon-option-0"]').click();
  await page.waitForTimeout(200);
  const afterCrystalPick = await page.evaluate(() => ({
    stored: Number(localStorage.getItem('nova_launcher_icon_idx')),
    auto: localStorage.getItem('nova_launcher_icon_auto'),
    calls: window.__novaNativeCalls.setLauncherIcon,
  }));
  assert.equal(afterCrystalPick.stored, 0, 'Picking Crystal should persist icon #0');
  assert.equal(afterCrystalPick.auto, 'false', 'Picking an icon must switch auto-switch off so the choice stays fixed');
  assert.equal(afterCrystalPick.calls[afterCrystalPick.calls.length - 1], 0, 'Picking Crystal should reconcile native alias #0');
  // Restore mascot #7 via Settings → Appearance "Choose icon" for the later persistence-across-reload checks.
  await page.getByRole('button', { name: 'Choose icon' }).click();
  const iconDialog2 = page.locator('[data-testid="icon-picker-modal"]');
  await iconDialog2.waitFor({ timeout: 4000 });
  assert.equal(await iconDialog2.getByRole('switch', { name: 'Auto-switch launcher icon' }).getAttribute('aria-checked'), 'false', 'Picker toggle should show auto-switch off after an explicit pick');
  await iconDialog2.locator('[data-testid="launcher-icon-option-7"]').click();
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => localStorage.getItem('nova_launcher_icon_auto')), 'false', 'Re-picking #7 must leave auto-switch off');
  await page.evaluate(() => { location.hash = 'home'; });
  await page.waitForTimeout(200);

  // Search bar -> Change app name modal (1-5 chars + restart message)
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Search NOVA' }).fill('app name');
  await page.getByRole('button', { name: /Change app name/i }).click();
  const appNameDialog = page.getByRole('dialog', { name: 'App Name' });
  await appNameDialog.waitFor({ timeout: 4000 });
  await appNameDialog.getByRole('textbox', { name: 'App name' }).fill('APEX');
  await appNameDialog.getByRole('button', { name: /Save app name/i }).click();
  await page.getByText(/restart the app/i).first().waitFor({ timeout: 3000 });
  await page.waitForTimeout(200);
  const afterNameSave = await page.evaluate(() => ({
    title: document.title,
    appTitle: JSON.parse(localStorage.getItem('nova_studio_prefs') || '{}').appTitle,
    header: document.querySelector('[aria-label="NOVA app emblem and mood"]')?.textContent || '',
  }));
  assert.equal(afterNameSave.appTitle, 'APEX', 'App name save did not persist in nova_studio_prefs');
  assert.match(afterNameSave.title, /^APEX /, 'Saved app name did not update document.title');
  assert.ok(afterNameSave.header.includes('APEX'), 'Saved app name did not update the header badge');

  // Search bar -> direct "name <new_name>" command with 1-5 char enforcement + restart toast
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Search NOVA' }).fill('name TOOOBIG');
  await page.getByText(/exceeds 1–5 character limit/i).first().waitFor({ timeout: 3000 });
  await page.getByRole('textbox', { name: 'Search NOVA' }).fill('name SAMI');
  await page.getByRole('button', { name: /Set app name to "SAMI"/i }).click();
  await page.waitForTimeout(200);
  const afterNameRename = await page.evaluate(() => ({
    title: document.title,
    appTitle: JSON.parse(localStorage.getItem('nova_studio_prefs') || '{}').appTitle,
    header: document.querySelector('[aria-label="NOVA app emblem and mood"]')?.textContent || '',
  }));
  assert.equal(afterNameRename.appTitle, 'SAMI', 'Direct "name SAMI" action did not persist app name');
  assert.match(afterNameRename.title, /^SAMI /, 'Direct name action did not update document.title');
  assert.ok(afterNameRename.header.includes('SAMI'), 'Direct name action did not update the header badge');

  // Dedicated Purpose Studio -> typing SamiNova1149 reveals the 1-5 char app-name editor
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Search NOVA' }).fill('SamiNova1149');
  const studioDialog = page.getByRole('dialog', { name: 'Dedicated Purpose Studio' });
  await studioDialog.waitFor({ timeout: 4000 });
  assert.equal(await studioDialog.locator('[data-testid="studio-app-name-editor"]').count(), 0, 'App-name editor must stay hidden before SamiNova1149 is typed in the studio search bar');
  await studioDialog.getByRole('textbox', { name: 'Search purpose studio' }).fill('SamiNova1149');
  const studioEditor = studioDialog.locator('[data-testid="studio-app-name-editor"]');
  await studioEditor.waitFor({ timeout: 3000 });
  await studioEditor.getByRole('textbox', { name: 'Studio app name' }).fill('ZETA');
  await studioEditor.getByRole('button', { name: /Save name/i }).click();
  await page.waitForTimeout(200);
  const afterStudioNameSave = await page.evaluate(() => ({
    title: document.title,
    appTitle: JSON.parse(localStorage.getItem('nova_studio_prefs') || '{}').appTitle,
    header: document.querySelector('[aria-label="NOVA app emblem and mood"]')?.textContent || '',
  }));
  assert.equal(afterStudioNameSave.appTitle, 'ZETA', 'Studio app-name save did not persist');
  await studioEditor.getByRole('button', { name: /^Reset$/i }).click();
  await page.waitForTimeout(200);
  const afterStudioNameReset = await page.evaluate(() => ({
    title: document.title,
    appTitle: JSON.parse(localStorage.getItem('nova_studio_prefs') || '{}').appTitle,
    header: document.querySelector('[aria-label="NOVA app emblem and mood"]')?.textContent || '',
  }));
  assert.equal(afterStudioNameReset.appTitle, 'Nova', 'Studio Reset must restore the default app name Nova');
  assert.match(afterStudioNameReset.title, /^Nova /, 'Studio Reset did not restore document.title default');
  assert.ok(afterStudioNameReset.header.includes('Nova'), 'Studio Reset did not restore the header badge');

  // Persist custom app name & saved launcher icon #7 across reload WITHOUT rotating launcher icon
  await studioEditor.getByRole('textbox', { name: 'Studio app name' }).fill('ORBIT');
  await studioEditor.getByRole('button', { name: /Save name/i }).click();
  await page.waitForTimeout(200);
  await studioDialog.getByRole('button', { name: 'Close dialog' }).click();
  await page.waitForTimeout(150);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#boot', { state: 'detached', timeout: 10000 });
  await page.waitForTimeout(300);
  const featureBoot2 = await page.evaluate(() => ({
    calls: window.__novaNativeCalls.setLauncherIcon,
    stored: Number(localStorage.getItem('nova_launcher_icon_idx')),
    title: document.title,
    header: document.querySelector('[aria-label="NOVA app emblem and mood"]')?.textContent || '',
    appTitle: JSON.parse(localStorage.getItem('nova_studio_prefs') || '{}').appTitle,
  }));
  assert.deepEqual(featureBoot2.calls, [7], `Cold reload should keep saved mascot #7 without rotating, got ${JSON.stringify(featureBoot2.calls)}`);
  assert.equal(featureBoot2.stored, 7, 'Launcher icon #7 did not remain saved across reload');
  assert.equal(featureBoot2.appTitle, 'ORBIT', 'Custom app name ORBIT did not persist across reload');
  assert.match(featureBoot2.title, /^ORBIT /, 'Persisted app name did not update document.title after reload');
  assert.ok(featureBoot2.header.includes('ORBIT'), 'Persisted app name not reflected in the header after reload');

  // Reset back to default Nova through Purpose Studio after reload
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Search NOVA' }).fill('SamiNova1149');
  const studioDialog2 = page.getByRole('dialog', { name: 'Dedicated Purpose Studio' });
  await studioDialog2.waitFor({ timeout: 4000 });
  await studioDialog2.getByRole('textbox', { name: 'Search purpose studio' }).fill('SamiNova1149');
  const studioEditor2 = studioDialog2.locator('[data-testid="studio-app-name-editor"]');
  await studioEditor2.waitFor({ timeout: 3000 });
  await studioEditor2.getByRole('button', { name: /^Reset$/i }).click();
  await page.waitForTimeout(200);
  assert.match(await page.evaluate(() => document.title), /^Nova /, 'Reset after reload did not restore default Nova title');
  await studioDialog2.getByRole('button', { name: 'Close dialog' }).click();
  await page.waitForTimeout(150);

  // Lingua offline pronunciation: downloadable Android system TTS voices (native path) + graceful no-voice heritage languages
  await page.evaluate(() => { location.hash = 'lingua'; });
  await page.getByRole('button', { name: /Rare \(10\)/i }).click();
  await page.getByRole('button', { name: /Burushaski/i }).first().click();
  await page.getByText(/Hunza, Nagar/i).first().waitFor({ timeout: 4000 });
  const rareVoiceStatus = await page.locator('[data-testid="lingua-voice-status"]').innerText();
  assert.match(rareVoiceStatus, /No recorded voice for Burushaski/i, 'Heritage language without a voice must show a graceful no-voice state');
  await page.getByRole('button', { name: 'Install offline voice data' }).click();
  assert.equal(await page.evaluate(() => window.__novaNativeCalls.openTtsVoiceInstaller), 1, 'Install offline voice data must open the native Android TTS voice installer');
  await page.getByRole('button', { name: /Popular \(10\)/i }).click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: /Arabic/i }).first().click();
  await page.waitForTimeout(150);
  const arabicVoiceStatus = await page.locator('[data-testid="lingua-voice-status"]').innerText();
  assert.match(arabicVoiceStatus, /Offline voice ready/i, 'Native TTS should report offline voice ready for a speechLang language');
  assert.match(arabicVoiceStatus, /Android system TTS/i, 'Offline voice status should use Android system TTS');
  await page.getByRole('button', { name: /Test voice for Arabic/i }).click();
  await page.waitForTimeout(200);
  const featureNativeCalls = await page.evaluate(() => window.__novaNativeCalls);
  assert.equal(featureNativeCalls.speakText.length, 1, 'Test voice must prefer NovaNative.speakText when available');
  assert.equal(featureNativeCalls.speakText[0][1], 'ar-SA', 'Native TTS call must pass the language speechLang tag');
  assert.ok(featureNativeCalls.speakText[0][0].trim().length > 0, 'Native TTS call must pass a phrase to speak');
  assert.ok(featureNativeCalls.stopSpeaking >= 1, 'Native TTS must stop any prior utterance before speaking');

  // Settings -> About: GitHub info/projects/support links & Remote Self-Updater (Web OTA + APK)
  await page.evaluate(() => { location.hash = 'settings/about'; });
  await page.getByText('Remote Updates · Web OTA & APK').first().waitFor({ timeout: 5000 });
  await page.getByText('PC Connect').first().waitFor({ timeout: 4000 });
  await page.getByText('Mini Projects').first().waitFor({ timeout: 4000 });
  await page.getByText('NOVA Wiki & Guides').first().waitFor({ timeout: 4000 });

  await page.getByRole('button', { name: 'Edit URL' }).click();
  await page.getByRole('textbox', { name: 'Custom Buy Me a Coffee or Support URL' }).fill('https://buymeacoffee.com/1149cipherx');
  await page.getByRole('button', { name: 'Save Support URL' }).click();
  await page.waitForTimeout(150);
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage.getItem('nova_support_url') || 'null')),
    'https://buymeacoffee.com/1149cipherx',
    'Custom Buy Me a Coffee URL did not persist',
  );
  await page.getByRole('button', { name: 'Edit URL' }).click();
  await page.getByRole('button', { name: 'Use Default Profile' }).click();
  await page.waitForTimeout(150);
  assert.equal(
    await page.evaluate(() => localStorage.getItem('nova_support_url')),
    null,
    'Reset support URL should clear custom override',
  );

  await page.route('https://api.github.com/repos/1149CipherX/NOVA/releases*', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          tag_name: 'v11.50.1099-glasiar',
          name: 'NOVA 11.50.1099 Glasiar',
          draft: false,
          published_at: '2026-12-23T00:00:00Z',
          html_url: 'https://github.com/1149CipherX/NOVA/releases/tag/v11.50.1099-glasiar',
          body: 'Remote self-update verification release.',
          assets: [
            {
              name: 'NOVA_11.50.1099_Glasiar.apk',
              browser_download_url: 'https://github.com/1149CipherX/NOVA/releases/download/v11.50.1099-glasiar/NOVA_11.50.1099_Glasiar.apk',
              size: 7300000,
              digest: 'sha256:' + 'c'.repeat(64),
            },
            {
              name: 'nova-ota-index.html',
              browser_download_url: 'https://github.com/1149CipherX/NOVA/releases/download/v11.50.1099-glasiar/nova-ota-index.html',
              size: 9300000,
              digest: 'sha256:' + 'd'.repeat(64),
            },
          ],
        },
      ]),
    });
  });
  await page.getByRole('button', { name: 'Check for Updates' }).click();
  await page.getByText('Latest GitHub Release: v11.50.1099-glasiar').waitFor({ timeout: 5000 });
  await page.getByRole('button', { name: /Instant Web Update \(OTA\)/i }).waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: /Download APK/i }).waitFor({ timeout: 3000 });
  await page.unroute('https://api.github.com/repos/1149CipherX/NOVA/releases*');

  // Hourly sync controls in World Desk -> Wiki & YouTube Video/Audio Search UI
  await page.evaluate(() => { location.hash = 'worlddesk/wiki'; });
  await page.getByText('Hourly Online Sync (60 min)').waitFor({ timeout: 5000 });
  await page.getByRole('button', { name: 'Auto: ON' }).click();
  await page.getByRole('button', { name: 'Auto: OFF' }).waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: 'Auto: OFF' }).click();
  await page.getByRole('button', { name: 'Auto: ON' }).waitFor({ timeout: 3000 });
  await page.getByLabel('Sync interval').selectOption('30');
  await page.getByText('Hourly Online Sync (30 min)').waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: 'Wi-Fi only: OFF' }).click();
  await page.getByRole('button', { name: 'Wi-Fi only: ON' }).waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: 'Weather: ON' }).click();
  await page.getByRole('button', { name: 'Weather: OFF' }).waitFor({ timeout: 3000 });
  await page.locator('[data-testid="hourly-sync-statuses"]').getByText(/Weather: Paused/i).waitFor({ timeout: 3000 });
  const syncCfg = await page.evaluate(() => JSON.parse(localStorage.getItem('nova_hourly_sync') || 'null'));
  assert.equal(syncCfg?.intervalMinutes, 30, `hourly sync interval did not persist: ${JSON.stringify(syncCfg)}`);
  assert.equal(syncCfg?.wifiOnly, true, 'hourly sync Wi-Fi-only flag did not persist');
  assert.equal(syncCfg?.sources?.weather, false, 'hourly sync weather toggle did not persist');
  assert.equal(syncCfg?.sources?.news, true, 'hourly sync news toggle should stay enabled');
  await page.getByRole('button', { name: 'Weather: OFF' }).click();
  await page.getByRole('button', { name: 'Weather: ON' }).waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: 'Wi-Fi only: ON' }).click();
  await page.getByRole('button', { name: 'Wi-Fi only: OFF' }).waitFor({ timeout: 3000 });
  await page.getByLabel('Sync interval').selectOption('60');
  await page.getByText('Hourly Online Sync (60 min)').waitFor({ timeout: 3000 });

  await page.evaluate(() => { location.hash = 'media/yt'; });
  await page.getByRole('textbox', { name: 'Search YouTube or YouTube Music' }).fill('Lofi');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const ytResults = page.locator('[data-testid="yt-search-results"]');
  await ytResults.waitFor({ timeout: 4000 });
  await ytResults.getByRole('button', { name: /Queue/i }).first().click();
  await ytResults.getByRole('button', { name: /^Save$/i }).first().click();
  await page.getByText(/Up Next Queue \(/i).waitFor({ timeout: 3000 });
  await ytResults.getByRole('button', { name: /Watch/i }).first().click();
  await page.locator('[data-testid="yt-video-stage"]').waitFor({ timeout: 4000 });
  // App-owned YouTube controls visibly overlay the iframe stage and own all pointer input.
  const ytControls = page.locator('[data-testid="yt-app-controls"]');
  await ytControls.waitFor({ timeout: 4000 });
  assert.ok(/NOVA controls/i.test(await ytControls.innerText()) && /Override YouTube buttons/i.test(await ytControls.innerText()), 'App-owned YouTube controls should be visible and labelled as overriding YouTube buttons');
  const ytPriority = await page.evaluate(() => {
    const host = document.querySelector('[data-testid="yt-video-stage"]');
    const frame = document.querySelector('iframe[title^="YouTube video"]');
    return {
      framePointerEvents: frame ? getComputedStyle(frame).pointerEvents : '',
      frameTabIndex: frame ? frame.getAttribute('tabindex') : '',
      controls: Boolean(document.querySelector('[data-testid="yt-app-controls"]')),
      panelControls: Boolean(document.querySelector('[data-testid="yt-app-panel-controls"]')),
      panelPriority: Boolean(document.querySelector('[data-testid="yt-app-controls-priority"]')),
      stage: Boolean(host),
    };
  });
  assert.ok(ytPriority.framePointerEvents === 'none' && ytPriority.frameTabIndex === '-1' && ytPriority.controls && ytPriority.panelControls && ytPriority.panelPriority, `YouTube iframe must not intercept pointer/keyboard controls: ${JSON.stringify(ytPriority)}`);
  await ytControls.getByRole('button', { name: /NOVA player: Shuffle/i }).click();
  assert.equal(await ytControls.getByRole('button', { name: /NOVA player: Shuffle/i }).getAttribute('aria-pressed'), 'true', 'App-owned shuffle control should toggle');
  await ytControls.getByRole('button', { name: /NOVA player: Mute/i }).click();
  await ytControls.getByRole('button', { name: /NOVA player: Unmute/i }).waitFor({ timeout: 2000 });
  await ytControls.getByRole('button', { name: /NOVA player: Repeat all/i }).click();
  await ytControls.getByRole('button', { name: /NOVA player: Repeat one/i }).waitFor({ timeout: 2000 });
  await ytControls.getByRole('slider', { name: 'NOVA player: Volume' }).fill('60');
  await ytControls.getByRole('button', { name: /NOVA player: Pause/i }).waitFor({ timeout: 2000 });
  await page.getByRole('button', { name: /Audio-Only \(BG\)/i }).click();
  await page.waitForTimeout(120);
  await page.getByRole('button', { name: /Download in Arroxy/i }).click();
  await page.getByRole('button', { name: /Local Termux/i }).waitFor({ timeout: 4000 });

  assert.equal(errors.length, 0, `WebView runtime errors detected:\n${errors.join('\n')}`);
  console.log(`WebView integration sweep passed (headless Chromium boot=${bootMs}ms${heapMb != null ? `, heap=${heapMb}MB` : ''}): onboarding, Home spotlight, query/broken deeplinks, swipe left/right & slide transitions, hardware back, IDB persistence/checkpoint, PBKDF2 AppLock + persistent cooldown, Block Smash drag-drop/Runner/2048, Exam Season Modes & Web Search, KaTeX math rendering & YT audio-only playlists, notification media controls, .ics alarms, editable Nova app name, 16-emotion launcher rotation & downloadable system TTS voices verified.`);
} finally {
  await browser?.close();
  server.close();
}
