import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';

const root = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-intel-'));
const require = createRequire(import.meta.url);

try {
  fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ type: 'commonjs' }));
  fs.mkdirSync(path.join(tmp, 'data'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'lib'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'modules'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'utils'), { recursive: true });

  // Transpile needed data files
  const walkTs = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkTs(path.join(d, e.name)) : e.name.endsWith('.ts') ? [path.join(d, e.name)] : []);
  const dataRoot = path.join(root, 'src', 'data');
  for (const full of walkTs(dataRoot)) {
    const rel = path.relative(dataRoot, full);
    const outPath = path.join(tmp, 'data', rel.replace(/\.ts$/, '.js'));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const depth = path.relative(path.dirname(outPath), path.join(tmp, 'data')).replace(/\\/g, '/') || '.';
    const code = fs.readFileSync(full, 'utf8').replaceAll('@/data/', `${depth}/`);
    fs.writeFileSync(outPath, ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText);
  }
  // Minimal mocks for standalone lib testing
  fs.writeFileSync(path.join(tmp, 'modules', 'registry.js'), 'exports.isModuleAllowedInMode = () => true; exports.moduleById = (id) => ({ id, name: id.toUpperCase() });');
  fs.writeFileSync(path.join(tmp, 'lib', 'androidBridge.js'), 'exports.triggerNativeHaptic = () => {};');
  fs.writeFileSync(path.join(tmp, 'utils', 'cn.js'), 'exports.cn = (...a) => a.filter(Boolean).join(" ");');
  fs.writeFileSync(path.join(tmp, 'lib', 'brand.js'), 'exports.brandText = (s) => s; exports.getAppTitle = () => "NOVA";');
  // Transpile libs
  for (const name of ['utils', 'storage', 'srs', 'interestEngine', 'usageTracker', 'studyIntelligence']) {
    let code = fs.readFileSync(path.join(root, 'src', 'lib', `${name}.ts`), 'utf8')
      .replaceAll('@/data/', '../data/')
      .replaceAll('@/modules/', '../modules/')
      .replaceAll('@/utils/', '../utils/')
      .replaceAll('@/lib/', './');
    fs.writeFileSync(path.join(tmp, 'lib', `${name}.js`), ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText);
  }

  const values = new Map();
  globalThis.localStorage = {
    get length() { return values.size; },
    key(i) { return [...values.keys()][i] ?? null; },
    getItem(k) { return values.get(k) ?? null; },
    setItem(k, v) { values.set(k, String(v)); },
    removeItem(k) { values.delete(k); },
  };
  globalThis.window = { dispatchEvent() {} };
  globalThis.document = { documentElement: { setAttribute() {}, removeAttribute() {}, style: { setProperty() {}, removeProperty() {} }, dataset: {} } };
  globalThis.CustomEvent = class { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } };

  const storage = require(path.join(tmp, 'lib', 'storage.js'));
  const intel = require(path.join(tmp, 'lib', 'studyIntelligence.js'));
  const interest = require(path.join(tmp, 'lib', 'interestEngine.js'));
  const usage = require(path.join(tmp, 'lib', 'usageTracker.js'));

  // 1. Multi-signal study recommendations & cross-module SRS sync
  storage.lsSet('nova_exam_result', [{ subject: 'Physics', pct: 58 }]);
  storage.lsSet('nova_examprep_mistakes', [{ subject: 'Physics', topic: 'Optics' }, { subject: 'Physics', topic: 'SHM' }]);
  storage.lsSet('nova_slo_mastery_v1', { 'physics::Unit 1': 1 });
  const added = intel.syncMissedQuestionsToSrs('Physics', [
    { question: 'Pair production threshold energy?', correct: '1.022 MeV', why: '2m_ec^2 = 1.022 MeV' },
    { question: 'Pair production threshold energy?', correct: '1.022 MeV', why: 'Duplicate should be ignored' },
  ]);
  assert.equal(added, 1, 'syncMissedQuestionsToSrs must deduplicate identical misses');
  const rx = intel.computeSmartStudyPrescription();
  assert.ok(rx.weakSubjects[0]?.id === 'physics', 'Physics must rank top weak subject');
  assert.ok(rx.recommendations.length >= 2 && rx.recommendations.some(r => /Physics/i.test(r.title) && /58%/.test(r.reason)));
  assert.ok(rx.crossModuleReadinessPct >= 0 && rx.crossModuleReadinessPct <= 100);

  // 2. Personalization controls (signal source toggles + topic muting + keyword removal)
  interest.toggleSeededInterest('faith');
  interest.trackInterestSignal('save', 'Quantum physics photons and double slit optics', 'physics');
  interest.toggleMutedTopic('faith');
  interest.setInterestSource('dwellUsage', false);
  const snap = interest.getInterestSnapshot(['Science']);
  const faithEntry = snap.ranked.find(r => r.id === 'faith');
  assert.equal(faithEntry?.score, 0, 'Muted topic must score 0 cleanly');
  assert.equal(snap.top?.id, 'physics', 'Active Physics signal should lead');
  const kwCount = snap.profile.keywords.length;
  if (kwCount > 0) {
    const afterRm = interest.removeInterestKeyword(snap.profile.keywords[0]);
    assert.equal(afterRm.keywords.length, kwCount - 1);
  }

  // 3. 7-day usage activity graph + oversized encrypted payload check
  usage.recordModuleSeconds('pythonlab', 180);
  const series = usage.getDailyUsageSeries(7);
  assert.equal(series.length, 7);
  assert.ok(series[6].seconds >= 180 && series[6].pct === 100);
  const bigEncRes = await storage.importSecureBackup('x'.repeat(15 * 1024 * 1024), 'pass');
  assert.equal(bigEncRes.ok, false, 'Oversized encrypted backup must reject before decryption');

  console.log('Intelligence smoke tests passed: multi-signal recommendations, SRS deduplication, personalization source/mute controls, 7-day insights & encrypted size guard verified.');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
