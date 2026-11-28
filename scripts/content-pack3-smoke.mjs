// Content pack 3 smoke test: structural validity of new Learning Paths, Writing formats and Careers.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const { X3_LEARNING_PATHS: P, X3_WRITING: W, X3_CAREERS: C } = await import('../src/data/expansions/contentPack3.ts');
const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const registry = read('src/modules/registry.ts');
const careersSrc = read('src/data/knowledge/careers.ts');
const TAGS = [...careersSrc.match(/export const TAGS = \[([^\]]+)\]/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]);
const existing = f => [...read(f).matchAll(/^\s+id: '([a-z0-9-]+)'/gm)].map(m => m[1]);

// Learning paths
assert.equal(P.length, 4);
assert.equal(new Set(P.map(p => p.id)).size, 4);
for (const id of existing('src/data/knowledge/learningPaths.ts')) assert.ok(!P.some(p => p.id === id), `path id collides: ${id}`);
for (const p of P) {
  assert.ok(p.title && p.subtitle && p.icon, p.id);
  assert.ok(registry.includes(`id: '${p.tool.id}'`), `${p.id}: unknown tool module ${p.tool.id}`);
  assert.ok(p.steps.length >= 4 && p.steps.every(s => s.title && s.minutes > 0 && s.body.length >= 2 && s.body.every(Boolean)), p.id);
  assert.ok(p.checkpoint.length >= 4, p.id);
  for (const q of p.checkpoint) {
    assert.equal(q.o.length, 4, `${p.id}: needs 4 options`);
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length, `${p.id}: answer index`);
    assert.equal(new Set(q.o).size, 4, `${p.id}: duplicate options in "${q.q}"`);
    assert.ok(q.why && q.why.length > 15, `${p.id}: explanation`);
  }
}
for (const p of P) assert.ok(new Set(p.checkpoint.map(q => q.a)).size >= 3, `${p.id}: correct answers should be spread across positions`);
const counts = [0, 0, 0, 0]; for (const p of P) for (const q of p.checkpoint) counts[q.a]++;
assert.ok(Math.max(...counts) <= 6, `answer positions too lopsided: ${counts}`);

// Writing formats
const writingExisting = [...(read('src/data/knowledge/writing.ts') + read('src/data/expansions/expansion.ts')).matchAll(/id: '([a-z0-9-]+)', name:/g)].map(m => m[1]);
assert.equal(W.length, 6);
for (const t of W) {
  assert.ok(!writingExisting.includes(t.id), `writing id collides: ${t.id}`);
  assert.ok(['Letter', 'Essay', 'Story', 'Report', 'Other'].includes(t.kind));
  for (const k of ['steps', 'phrases', 'checklist', 'mistakes']) assert.ok(t[k].length >= 3, `${t.id}.${k}`);
  assert.equal(!!t.fields, !!t.draft, `${t.id}: fields and draft go together`);
  if (t.draft) {
    const blank = t.draft({});
    assert.equal(typeof blank, 'string'); assert.ok(blank.length > 80);
    const filled = t.draft(Object.fromEntries(t.fields.map(f => [f.k, `«${f.k}»`])));
    for (const f of t.fields) assert.ok(filled.includes(`«${f.k}»`), `${t.id}: field ${f.k} unused in draft`);
    assert.ok(!/undefined|\[object/.test(blank + filled));
  }
}

// Careers
const careerTitles = [...(careersSrc + read('src/data/expansions/expansion.ts') + read('src/data/expansions/expansion2.ts')).matchAll(/title: '([^']+)', tags/g)].map(m => m[1].toLowerCase());
assert.equal(C.length, 6);
assert.equal(new Set(C.map(c => c.id)).size, 6);
for (const c of C) {
  assert.ok(!careerTitles.includes(c.title.toLowerCase()), `career title collides: ${c.title}`);
  assert.ok(c.tags.length >= 1 && c.tags.every(t => TAGS.includes(t)), `${c.id}: tags`);
  assert.ok(c.what && c.skills.length >= 3 && c.path.length >= 3 && c.prepNow.length >= 3 && c.tests.length >= 1, c.id);
  assert.ok(c.tests.every(t => /confirm|check|vary|requirements|institute/i.test(t)), `${c.id}: tests must tell the reader to verify current rules`);
}

// Merge wiring + user-facing count
assert.match(read('src/data/knowledge/learningPaths.ts'), /LEARNING_PATHS\.push\(\.\.\.X3_LEARNING_PATHS\.filter/);
assert.match(read('src/data/knowledge/writing.ts'), /TEMPLATES\.push\(\.\.\.X3_WRITING\.filter/);
assert.match(careersSrc, /CAREERS\.push\(\.\.\.X3_CAREERS\.filter/);
const total = existing('src/data/knowledge/learningPaths.ts').length + P.length;
assert.match(registry, new RegExp(`${total} guided tracks`), `registry description should say ${total} guided tracks`);
console.log(`Content pack 3 smoke test passed (${P.length} paths, ${W.length} writing formats, ${C.length} careers).`);
