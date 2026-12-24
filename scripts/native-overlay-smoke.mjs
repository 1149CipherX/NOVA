// Native overlay integrity checks (`native/glasiar-shell`) that do not need an Android build:
// manifest receivers/services <-> provider classes <-> provider info XML <-> layouts <-> Java bound ids,
// plus the transparent launcher icon overlays (six density buckets) and web launcher icons.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const overlay = path.join(root, 'native', 'glasiar-shell');
const overlayPath = (...parts) => path.join(overlay, ...parts);
const read = (...parts) => fs.readFileSync(overlayPath(...parts), 'utf8');
const exists = (...parts) => fs.existsSync(overlayPath(...parts));

const failures = [];
let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    failures.push(name);
    console.error(`FAIL ${name} :: ${error?.message ?? error}`);
  }
};

const WIDGETS = [
  {
    provider: 'NovaBriefWidgetProvider',
    layout: 'nova_brief_widget',
    info: 'nova_brief_widget_info',
    cells: [4, 2],
    route: ['home', ''],
    ids: [
      'nova_brief_widget_root', 'nova_brief_widget_title', 'nova_brief_widget_streak',
      'nova_brief_widget_weather', 'nova_brief_widget_condition', 'nova_brief_widget_headline',
      'nova_brief_widget_meta',
    ],
  },
  {
    provider: 'NovaBriefCompactWidgetProvider',
    layout: 'nova_brief_compact_widget',
    info: 'nova_brief_compact_widget_info',
    cells: [2, 2],
    route: ['home', ''],
    ids: [
      'nova_brief_compact_root', 'nova_brief_compact_title', 'nova_brief_compact_streak',
      'nova_brief_compact_weather', 'nova_brief_compact_condition', 'nova_brief_compact_headline',
    ],
  },
  {
    provider: 'NovaBriefWideWidgetProvider',
    layout: 'nova_brief_wide_widget',
    info: 'nova_brief_wide_widget_info',
    cells: [4, 1],
    route: ['home', ''],
    ids: [
      'nova_brief_wide_root', 'nova_brief_wide_title', 'nova_brief_wide_streak',
      'nova_brief_wide_weather', 'nova_brief_wide_condition', 'nova_brief_wide_headline',
      'nova_brief_wide_meta',
    ],
  },
  {
    provider: 'NovaWeatherWidgetProvider',
    layout: 'nova_weather_widget',
    info: 'nova_weather_widget_info',
    cells: [2, 2],
    route: ['worlddesk', 'weather'],
    ids: [
      'nova_weather_widget_root', 'nova_weather_widget_title', 'nova_weather_widget_temp',
      'nova_weather_widget_condition', 'nova_weather_widget_city', 'nova_weather_widget_meta',
    ],
  },
  {
    provider: 'NovaHeadlineWidgetProvider',
    layout: 'nova_headline_widget',
    info: 'nova_headline_widget_info',
    cells: [4, 1],
    route: ['worlddesk', 'news'],
    ids: [
      'nova_headline_widget_root', 'nova_headline_widget_title', 'nova_headline_widget_source',
      'nova_headline_widget_headline',
    ],
  },
  {
    provider: 'NovaStudyStreakWidgetProvider',
    layout: 'nova_streak_widget',
    info: 'nova_streak_widget_info',
    cells: [2, 2],
    route: ['review', ''],
    ids: [
      'nova_streak_widget_root', 'nova_streak_widget_title', 'nova_streak_widget_streak',
      'nova_streak_widget_caption', 'nova_streak_widget_timer', 'nova_streak_widget_meta',
    ],
  },
  {
    provider: 'NovaExamWidgetProvider',
    layout: 'nova_exam_widget',
    info: 'nova_exam_widget_info',
    cells: [2, 2],
    route: ['examprep', ''],
    ids: [
      'nova_exam_widget_root', 'nova_exam_widget_title', 'nova_exam_widget_days',
      'nova_exam_widget_caption', 'nova_exam_widget_date',
    ],
  },
  {
    provider: 'NovaPlanWidgetProvider',
    layout: 'nova_plan_widget',
    info: 'nova_plan_widget_info',
    cells: [4, 2],
    route: ['planner', ''],
    ids: [
      'nova_plan_widget_root', 'nova_plan_widget_title', 'nova_plan_widget_progress',
      'nova_plan_widget_tasks', 'nova_plan_widget_meta',
    ],
  },
  {
    provider: 'NovaMediaWidgetProvider',
    layout: 'nova_media_widget',
    info: 'nova_media_widget_info',
    cells: [4, 2],
    route: ['media', ''],
    ids: [
      'nova_media_widget_root', 'nova_media_widget_title', 'nova_media_widget_state',
      'nova_media_widget_track', 'nova_media_widget_subtitle', 'nova_media_widget_progress',
      'nova_media_widget_meta',
    ],
  },
  {
    provider: 'NovaToolsWidgetProvider',
    layout: 'nova_tools_widget',
    info: 'nova_tools_widget_info',
    cells: [4, 2],
    route: ['toolbox', ''],
    ids: [
      'nova_tools_widget_root', 'nova_tools_widget_title', 'nova_tools_widget_python',
      'nova_tools_widget_typing', 'nova_tools_widget_notes', 'nova_tools_widget_meta',
    ],
  },
  {
    provider: 'NovaMotivationWidgetProvider',
    layout: 'nova_motivation_widget',
    info: 'nova_motivation_widget_info',
    cells: [4, 2],
    route: ['inspire', 'quotes'],
    ids: [
      'nova_motivation_widget_root', 'nova_motivation_widget_title', 'nova_motivation_widget_quote',
      'nova_motivation_widget_by', 'nova_motivation_widget_meta',
    ],
  },
];

const manifestComponents = read('manifest-components.xml');
const valuesXml = read('res', 'values', 'nova_brief_widget.xml');
const widgetJava = read('java', 'nova', 'sami', 'app', 'NovaBriefWidget.java');

const definedStrings = new Set([...valuesXml.matchAll(/<string name="([^"]+)"/g)].map(m => m[1]));

const webpInfo = (buf) => {
  assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
  assert.equal(buf.toString('ascii', 8, 12), 'WEBP');
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    const flags = buf[20];
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height, alpha: Boolean(flags & 0x10), format: chunk };
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, alpha: true, format: chunk };
  }
  if (chunk === 'VP8 ') {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
      alpha: false,
      format: chunk,
    };
  }
  throw new Error(`Unknown WebP chunk ${chunk}`);
};

const pngInfo = (buf) => {
  assert.equal(buf.toString('hex', 0, 8), '89504e470d0a1a0a', 'not a PNG');
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bitDepth: buf[24],
    colorType: buf[25],
    alpha: buf[25] === 6 || buf[25] === 4,
  };
};

test('manifest declares all eleven exported widget receivers + tile service', () => {
  for (const widget of WIDGETS) {
    const pattern = new RegExp(
      `<receiver[^>]*android:name="nova\\.sami\\.app\\.${widget.provider}"[^>]*android:exported="true"[^>]*>[\\s\\S]*?APPWIDGET_UPDATE[\\s\\S]*?android\\.appwidget\\.provider[\\s\\S]*?@xml/${widget.info}`,
    );
    assert.match(manifestComponents, pattern, `missing receiver block for ${widget.provider}`);
    assert.match(
      manifestComponents,
      new RegExp(`android:label="@string/([^"]+)"[^>]*>\\s*<intent-filter>\\s*<action android:name="android.appwidget.action.APPWIDGET_UPDATE"/>\\s*</intent-filter>\\s*<meta-data android:name="android.appwidget.provider" android:resource="@xml/${widget.info}"/>`),
      'widget receiver structure changed',
    );
  }
  assert.equal((manifestComponents.match(/<receiver\b/g) || []).length, WIDGETS.length, 'expected exactly one receiver per widget');
  assert.match(
    manifestComponents,
    /<service android:name="nova\.sami\.app\.NovaBriefTileService" android:exported="true"[\s\S]*?BIND_QUICK_SETTINGS_TILE[\s\S]*?QS_TILE/,
    'tile service declaration changed',
  );
  for (const [, ref] of manifestComponents.matchAll(/@string\/([a-z0-9_]+)/g)) {
    assert.ok(definedStrings.has(ref), `manifest references undefined @string/${ref}`);
  }
  for (const [, ref] of manifestComponents.matchAll(/@xml\/([a-z0-9_]+)/g)) {
    assert.ok(exists('res', 'xml', `${ref}.xml`), `manifest references missing @xml/${ref}`);
  }
  for (const [, ref] of manifestComponents.matchAll(/@mipmap\/([a-z0-9_]+)/g)) {
    assert.ok(exists('res', 'mipmap-nodpi', `${ref}.png`), `manifest references missing @mipmap/${ref}`);
  }
});

for (const widget of WIDGETS) {
  test(`${widget.provider} class, info XML, layout and Java bindings`, () => {
    const providerFile = path.join('java', 'nova', 'sami', 'app', `${widget.provider}.java`);
    assert.ok(exists(providerFile), `missing provider class ${providerFile}`);
    const provider = read(providerFile);
    assert.match(provider, new RegExp(`class ${widget.provider} extends AppWidgetProvider`));
    const constName = new RegExp(`LAYOUT_[A-Z_]+\\s*=\\s*"${widget.layout}"`).exec(widgetJava)?.[0]?.split(/\s*=/)[0];
    assert.ok(constName, `NovaBriefWidget.java has no layout constant for ${widget.layout}`);
    assert.ok(
      provider.includes(`NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.${constName})`),
      `${widget.provider} must call updateViews with NovaBriefWidget.${constName}`,
    );

    const infoXml = read('res', 'xml', `${widget.info}.xml`);
    assert.match(infoXml, /<appwidget-provider\b/);
    assert.match(infoXml, new RegExp(`android:initialLayout="@layout/${widget.layout}"`));
    assert.match(infoXml, new RegExp(`android:previewLayout="@layout/${widget.layout}"`));
    assert.match(infoXml, new RegExp(`android:targetCellWidth="${widget.cells[0]}"`));
    assert.match(infoXml, new RegExp(`android:targetCellHeight="${widget.cells[1]}"`));
    assert.match(infoXml, /android:updatePeriodMillis="0"/, 'widgets must rely on push refreshes');
    assert.match(infoXml, /android:widgetCategory="home_screen"/);
    const descRef = /android:description="@string\/([a-z0-9_]+)"/.exec(infoXml)?.[1];
    assert.ok(descRef && definedStrings.has(descRef), `${widget.info} description must resolve to a defined string`);
    assert.match(infoXml, /android:minWidth="\d+dp"/);
    assert.match(infoXml, /android:minHeight="\d+dp"/);
    assert.match(infoXml, /android:minResizeWidth="\d+dp"/);
    assert.match(infoXml, /android:minResizeHeight="\d+dp"/);

    const layoutXml = read('res', 'layout', `${widget.layout}.xml`);
    const allowedViews = new Set([
      'LinearLayout', 'FrameLayout', 'RelativeLayout', 'GridLayout',
      'TextView', 'ImageView', 'Button', 'ProgressBar', 'Space',
    ]);
    const tags = [...layoutXml.matchAll(/<([A-Za-z][\w.]*)/g)].map(m => m[1]).filter(tag => tag !== 'xml');
    assert.ok(tags.length >= 3, 'layout must contain multiple RemoteViews-safe elements');
    for (const tag of tags) {
      assert.ok(allowedViews.has(tag), `${widget.layout} uses non-RemoteViews tag <${tag}>`);
    }
    assert.equal(tags[0], 'LinearLayout', 'widget layouts must use a LinearLayout root');
    for (const id of widget.ids) {
      assert.ok(layoutXml.includes(`@+id/${id}"`), `${widget.layout} is missing @+id/${id}`);
    }
    const bgRef = /android:background="@drawable\/([a-z0-9_]+)"/.exec(layoutXml)?.[1];
    assert.ok(bgRef && exists('res', 'drawable', `${bgRef}.xml`), `${widget.layout} background drawable is missing`);
    for (const [, ref] of layoutXml.matchAll(/@string\/([a-z0-9_]+)/g)) {
      assert.ok(definedStrings.has(ref), `${widget.layout} references undefined @string/${ref}`);
    }

    const dispatch = new RegExp(`if \\(${constName}\\.equals\\(layoutName\\)\\) return (build\\w+)\\(context\\);`).exec(widgetJava)?.[1];
    assert.ok(dispatch, `buildRemoteViews does not dispatch ${constName}`);
    const builder = new RegExp(`private static RemoteViews ${dispatch}\\(Context context\\) \\{([\\s\\S]*?)\\n    \\}`).exec(widgetJava)?.[1];
    assert.ok(builder, `missing ${dispatch} implementation`);
    assert.ok(builder.includes(`create(context, ${constName})`), `${dispatch} must inflate ${widget.layout}`);
    for (const id of widget.ids) {
      // Title ids are static XML labels (no per-refresh text binding needed).
      if (id.endsWith('_title')) continue;
      assert.ok(builder.includes(`"${id}"`), `${dispatch} does not bind id ${id}`);
    }
    assert.ok(builder.includes(`bindOpen(views, context, "${widget.ids[0]}", "${widget.route[0]}", "${widget.route[1]}"`), `${dispatch} must bind the root tap target to ${widget.route.join('/')}`);
  });
}

test('NovaBriefWidget refresh iterates every provider and never throws', () => {
  const ids = [
    'NovaBriefWidgetProvider', 'NovaBriefCompactWidgetProvider', 'NovaBriefWideWidgetProvider',
    'NovaWeatherWidgetProvider', 'NovaHeadlineWidgetProvider', 'NovaStudyStreakWidgetProvider',
    'NovaExamWidgetProvider', 'NovaPlanWidgetProvider',
  ];
  for (const provider of ids) {
    assert.ok(
      widgetJava.includes(`refreshProvider(app, manager, ${provider}.class,`),
      `refreshAll does not refresh ${provider}`,
    );
  }
  assert.ok(widgetJava.includes('NovaBriefTileService.requestRefresh(app)'), 'refreshAll must refresh the QS tile');
  assert.ok(widgetJava.includes('PendingIntent.FLAG_IMMUTABLE'), 'PendingIntent must stay immutable on API 23+');
  assert.ok(widgetJava.includes('setContentDescription'), 'widget roots need accessible content descriptions');
  for (const provider of ['NovaMediaWidgetProvider', 'NovaToolsWidgetProvider', 'NovaMotivationWidgetProvider']) {
    assert.ok(
      widgetJava.includes(`refreshProvider(app, manager, ${provider}.class,`),
      `refreshAll does not refresh ${provider}`,
    );
  }
  for (const module of ['home', 'worlddesk', 'review', 'examprep', 'planner', 'media', 'toolbox', 'inspire']) {
    assert.ok(widgetJava.includes(`"${module}"`), `tap intent must support the ${module} destination`);
  }
  for (const code of ['OPEN_REQUEST_CODE', 'OPEN_REQUEST_CODE_WEATHER', 'OPEN_REQUEST_CODE_NEWS', 'OPEN_REQUEST_CODE_REVIEW', 'OPEN_REQUEST_CODE_EXAM', 'OPEN_REQUEST_CODE_PLAN', 'OPEN_REQUEST_CODE_MEDIA', 'OPEN_REQUEST_CODE_TOOLS', 'OPEN_REQUEST_CODE_MOTIVATION']) {
    assert.ok(widgetJava.includes(code), `missing distinct PendingIntent request code ${code}`);
  }
  assert.ok(widgetJava.includes('nova://nav/'), 'widget intents must mirror the nova://nav route');
});

test('transparent launcher icon overlays cover all six density buckets', () => {
  const densities = [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192], ['nodpi', 512]];
  for (const [density, size] of densities) {
    const dir = overlayPath('res', `mipmap-${density}`);
    assert.ok(fs.existsSync(dir), `missing mipmap-${density}`);
    const files = fs.readdirSync(dir).sort();
    const expected = [
      'ic_nova.png', 'ic_nova_chrome.png', 'ic_nova_nstar.png',
      ...Array.from({ length: 16 }, (_, i) => `ic_nova_emo_${i + 1}.webp`),
    ].sort();
    assert.deepEqual(files, expected, `mipmap-${density} entries changed`);
    for (let i = 1; i <= 16; i += 1) {
      const info = webpInfo(fs.readFileSync(path.join(dir, `ic_nova_emo_${i}.webp`)));
      assert.ok(info.alpha, `ic_nova_emo_${i}.webp in mipmap-${density} has no alpha channel`);
      assert.deepEqual([info.width, info.height], [size, size], `ic_nova_emo_${i}.webp in mipmap-${density} has wrong size`);
    }
    for (const name of ['ic_nova.png', 'ic_nova_chrome.png', 'ic_nova_nstar.png']) {
      const info = pngInfo(fs.readFileSync(path.join(dir, name)));
      assert.ok(info.alpha, `${name} in mipmap-${density} must be RGBA`);
      assert.equal(info.bitDepth, 8, `${name} in mipmap-${density} must be 8-bit`);
      assert.deepEqual([info.width, info.height], [size, size], `${name} in mipmap-${density} has wrong size`);
    }
  }
});

test('transparent web launcher icons and brand sources stay RGBA', () => {
  for (let i = 1; i <= 16; i += 1) {
    const file = path.join(root, 'src', 'assets', 'launcher', `emo-${String(i).padStart(2, '0')}.webp`);
    assert.ok(fs.existsSync(file), `missing ${file}`);
    const info = webpInfo(fs.readFileSync(file));
    assert.ok(info.alpha, `emo-${String(i).padStart(2, '0')}.webp must carry an alpha channel`);
    assert.deepEqual([info.width, info.height], [192, 192], `emo-${String(i).padStart(2, '0')}.webp must stay 192x192`);
  }
  for (const name of ['nova-crystal.png', 'nova-chrome.png', 'nova-nstar.png']) {
    const info = pngInfo(fs.readFileSync(path.join(root, 'src', 'assets', name)));
    assert.ok(info.alpha, `${name} must carry 8-bit RGBA`);
    assert.deepEqual([info.width, info.height], [512, 512], `${name} must stay 512x512`);
  }
});

test('self-updater native overlay declares REQUEST_INSTALL_PACKAGES, FileProvider, and OTA hooks', () => {
  const manifestXml = read('manifest-components.xml');
  assert.ok(manifestXml.includes('android.permission.REQUEST_INSTALL_PACKAGES'), 'manifest-components.xml missing REQUEST_INSTALL_PACKAGES');
  assert.ok(manifestXml.includes('androidx.core.content.FileProvider'), 'manifest-components.xml missing FileProvider');
  assert.ok(manifestXml.includes('nova.sami.app.fileprovider'), 'manifest-components.xml missing fileprovider authority');
  assert.ok(exists('res', 'xml', 'nova_file_paths.xml'), 'missing res/xml/nova_file_paths.xml');
  const filePaths = read('res', 'xml', 'nova_file_paths.xml');
  assert.ok(filePaths.includes('nova_updates/'), 'nova_file_paths.xml missing nova_updates/');
  assert.ok(exists('java', 'nova', 'sami', 'app', 'NovaUpdateHelper.java'), 'missing NovaUpdateHelper.java');
  const updateJava = read('java', 'nova', 'sami', 'app', 'NovaUpdateHelper.java');
  for (const symbol of ['interceptAppRequest', 'startSelfUpdate', 'installStagedApk', 'confirmOtaBoot', 'isAllowedReleaseUrl']) {
    assert.ok(updateJava.includes(symbol), `NovaUpdateHelper.java missing ${symbol}`);
  }
  const bridgeSmali = read('smali', 'nova', 'sami', 'app', 'NovaExtraBridge.smali');
  for (const method of ['getUpdateInfo()', 'requestInstallPermission()', 'startSelfUpdate(', 'installStagedApk()', 'clearStagedOta()', 'confirmOtaBoot(']) {
    assert.ok(bridgeSmali.includes(method), `NovaExtraBridge.smali missing ${method}`);
  }
  for (const clientSmali of ['MainActivity$1.smali', 'MainActivity$2.smali']) {
    assert.ok(exists('smali', 'nova', 'sami', 'app', clientSmali), `missing ${clientSmali}`);
    assert.ok(read('smali', 'nova', 'sami', 'app', clientSmali).includes('NovaUpdateHelper;->interceptAppRequest'), `${clientSmali} missing Web OTA hook`);
  }
  assert.ok(manifestXml.includes('NovaHourlySyncService'), 'manifest-components.xml missing NovaHourlySyncService');
  assert.ok(manifestXml.includes('BIND_JOB_SERVICE'), 'manifest-components.xml missing BIND_JOB_SERVICE');
  assert.ok(exists('java', 'nova', 'sami', 'app', 'NovaHourlySyncService.java'), 'missing NovaHourlySyncService.java');
  assert.ok(exists('java', 'nova', 'sami', 'app', 'NovaYtSearchHelper.java'), 'missing NovaYtSearchHelper.java');
  const hourlySyncJava = read('java', 'nova', 'sami', 'app', 'NovaHourlySyncService.java');
  for (const symbol of ['intervalMinutes', 'wifiOnly', 'NETWORK_TYPE_UNMETERED', 'NETWORK_TYPE_ANY', 'setPeriodic(', 'js.cancel(JOB_ID)', 'parseSourceEnabled']) {
    assert.ok(hourlySyncJava.includes(symbol), `NovaHourlySyncService.java missing configurable sync support: ${symbol}`);
  }
  for (const method of ['scheduleHourlySync(', 'getNativeHourlyCache()', 'searchYouTubeNative(', 'fetchYtPlaylistFeedNative(', 'downloadMediaToDeviceNative(']) {
    assert.ok(bridgeSmali.includes(method), `NovaExtraBridge.smali missing ${method}`);
  }
});

console.log(`Overlay smoke: ${passed} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
