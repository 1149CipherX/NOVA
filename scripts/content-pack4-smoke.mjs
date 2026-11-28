// Content pack 4 smoke test: health guides, myths, beginner plan and ethics/legal additions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const P = await import('../src/data/expansions/contentPack4.ts');
const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const know = read('src/data/knowledge/knowledge.ts');

// Health guides
const CATS = ['Sleep', 'Body', 'Food & Water', 'Mind', 'Safety'];
assert.ok(P.HEALTH_GUIDES.length >= 10);
assert.equal(new Set(P.HEALTH_GUIDES.map(g => g.id)).size, P.HEALTH_GUIDES.length);
for (const c of CATS) assert.ok(P.HEALTH_GUIDES.some(g => g.cat === c), `category with no guide: ${c}`);
for (const g of P.HEALTH_GUIDES) {
  assert.ok(CATS.includes(g.cat) && g.title && g.summary, g.id);
  assert.ok(g.points.length >= 4 && g.points.every(p => p.length > 15), g.id);
}
// Safety-sensitive guides must carry a "when to get help" note
for (const id of ['sleep-rhythm', 'move-safely', 'heat-hydration', 'ramadan', 'stress-reset', 'caffeine', 'hygiene']) {
  const g = P.HEALTH_GUIDES.find(x => x.id === id); assert.ok(g?.seeDoctor, `${id} needs a seeDoctor note`);
}
const stress = P.HEALTH_GUIDES.find(g => g.id === 'stress-reset');
assert.match(stress.seeDoctor, /emergency|crisis/i, 'stress guide must mention urgent help');
const all = JSON.stringify(P.HEALTH_GUIDES);
assert.ok(!/\b\d+\s?(mg|ml|tablet|pill|dose)\b/i.test(all), 'no medicine or dosing instructions');
assert.ok(!/\b(calorie|kcal|fasting for weight|lose \d)/i.test(all), 'no calorie or weight-loss targets');

// Myths + plan
assert.ok(P.HEALTH_MYTHS.length >= 8 && P.HEALTH_MYTHS.every(m => m.myth && m.fact.length > 30));
assert.equal(new Set(P.HEALTH_MYTHS.map(m => m.myth)).size, P.HEALTH_MYTHS.length);
assert.deepEqual(P.BEGINNER_PLAN.map(w => w.week), [1, 2, 3, 4]);
assert.ok(P.BEGINNER_PLAN.every(w => w.sessions.length >= 5 && w.focus && w.note));

// Ethics / legal additions
const countIn = (name) => (know.match(new RegExp(`export const ${name} = \\[([\\s\\S]*?)\\n\\];`))?.[1].match(/\{ (?:t|myth|sit):/g) ?? []).length;
assert.ok(P.X4_VIRTUES.length === 3 && P.X4_VICES.length === 3 && P.X4_LEGAL_MYTHS.length === 6 && P.X4_ETHIC_SCENARIOS.length === 6);
const norm = x => x.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const walkData = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkData(new URL(`${e.name}/`, d)) : e.name.endsWith('.ts') && e.name !== 'contentPack4.ts' ? [fs.readFileSync(new URL(e.name, d), 'utf8')] : []);
const others = walkData(new URL('../src/data/', import.meta.url)).join('\n');
const othersNorm = norm(others);
for (const [name, list, key] of [['VIRTUES', P.X4_VIRTUES, 't'], ['VICES', P.X4_VICES, 't'], ['LEGAL_MYTHS', P.X4_LEGAL_MYTHS, 'myth'], ['ETHIC_SCENARIOS', P.X4_ETHIC_SCENARIOS, 'sit']]) {
  for (const item of list) assert.ok(!othersNorm.includes(norm(item[key])), `${name} duplicates an entry in another data file: ${item[key].slice(0, 50)}`);
  // virtue/vice names: also compare the transliterated name alone (e.g. "Amanat")
  if (key === 't') for (const item of list) { const nm = (item.t.match(/\(([^)]+)\)/) ?? [])[1]; if (nm) assert.ok(!othersNorm.includes(`(${norm(nm)})`.replace(/[()]/g, '')) || false, `${name}: ${nm} already present`); }
  assert.equal(new Set(list.map(i => i[key])).size, list.length);
}
for (const s of P.X4_ETHIC_SCENARIOS) {
  assert.equal(s.opts.length, 3); assert.ok(s.best >= 0 && s.best < 3 && s.why.length > 30);
}
assert.ok(new Set(P.X4_ETHIC_SCENARIOS.map(s => s.best)).size >= 2, 'best answers should not all share one position');
for (const m of P.X4_LEGAL_MYTHS) assert.ok(m.fact.length > 40);
for (const n of ['VIRTUES', 'VICES', 'LEGAL_MYTHS', 'ETHIC_SCENARIOS']) assert.match(know, new RegExp(`${n}\\.push\\(\\.\\.\\.X4_`));

// UI wiring
const sys = read('src/modules/SystemA.tsx');
assert.match(sys, /'guides'/); assert.match(sys, /<HealthGuides \/>/);
const ui = read('src/components/HealthGuides.tsx');
assert.ok(!/localStorage|lsSet|useLocalState/.test(ui), 'health guides store nothing');
assert.match(ui, /not medical advice/i);
console.log(`Content pack 4 smoke test passed (${P.HEALTH_GUIDES.length} health guides, ${P.HEALTH_MYTHS.length} myths, 4-week plan, ethics +${P.X4_VIRTUES.length + P.X4_VICES.length + P.X4_LEGAL_MYTHS.length + P.X4_ETHIC_SCENARIOS.length}).`);
