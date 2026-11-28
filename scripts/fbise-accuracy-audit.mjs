// FBISE HSSC-II Syllabus Alignment & Q/A Accuracy Audit
import assert from 'node:assert/strict';
import ts from 'typescript';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-fbise-'));
try {
  fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ type: 'commonjs' }));
  const walkTs = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkTs(path.join(d, e.name)) : e.name.endsWith('.ts') ? [path.join(d, e.name)] : []);
  const dataRoot = path.join(root, 'src', 'data');
  for (const full of walkTs(dataRoot)) {
    const rel = path.relative(dataRoot, full);
    const outPath = path.join(tmp, 'data', rel.replace(/\.ts$/, '.js'));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const depth = path.relative(path.dirname(outPath), path.join(tmp, 'data')).replace(/\\/g, '/') || '.';
    const code = fs.readFileSync(full, 'utf8').replaceAll('@/data/', `${depth}/`);
    fs.writeFileSync(
      outPath,
      ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText,
    );
  }
  const req = createRequire(import.meta.url);
  const { SUBJECTS } = req(path.join(tmp, 'data', 'subjects', 'study.js'));
  const { SOLVED_ANSWERS } = req(path.join(tmp, 'data', 'subjects', 'solvedAnswers.js'));
  const { OFFICIAL_PAPER_SOURCES } = req(path.join(tmp, 'data', 'subjects', 'officialPaperSources.js'));
  const { FBISE_SUBJECT_FOCUS } = req(path.join(tmp, 'data', 'subjects', 'fbiseExamFocus.js'));
  const { SUBJECT_DEEP_PACK } = req(path.join(tmp, 'data', 'subjects', 'subjectDetailedPack.js'));

  const expectedIds = ['cs', 'english', 'math', 'pakstudies', 'physics', 'tarjuma', 'urdu'];
  assert.deepEqual(SUBJECTS.map(s => s.id).sort(), expectedIds);
  assert.deepEqual(Object.keys(FBISE_SUBJECT_FOCUS).sort(), expectedIds);
  assert.deepEqual(OFFICIAL_PAPER_SOURCES.map(x => x.id).sort(), expectedIds);
  assert.deepEqual(Object.keys(SUBJECT_DEEP_PACK).sort(), expectedIds);

  // Verify 2026-27 exact subject paper blueprints (total marks, theory vs practical & MCQ counts)
  assert.equal(FBISE_SUBJECT_FOCUS.english.paperBlueprint.mcqCount, 20);
  assert.equal(FBISE_SUBJECT_FOCUS.english.paperBlueprint.totalMarks, 100);
  assert.equal(FBISE_SUBJECT_FOCUS.urdu.paperBlueprint.mcqCount, 20);
  assert.equal(FBISE_SUBJECT_FOCUS.math.paperBlueprint.mcqCount, 20);
  assert.equal(FBISE_SUBJECT_FOCUS.cs.paperBlueprint.mcqCount, 13);
  assert.equal(FBISE_SUBJECT_FOCUS.cs.paperBlueprint.theoryMarks, 75);
  assert.equal(FBISE_SUBJECT_FOCUS.cs.paperBlueprint.practicalMarks, 25);
  assert.equal(FBISE_SUBJECT_FOCUS.physics.paperBlueprint.mcqCount, 17);
  assert.equal(FBISE_SUBJECT_FOCUS.physics.paperBlueprint.theoryMarks, 85);
  assert.equal(FBISE_SUBJECT_FOCUS.physics.paperBlueprint.practicalMarks, 15);
  assert.equal(FBISE_SUBJECT_FOCUS.pakstudies.paperBlueprint.totalMarks, 50);
  assert.equal(FBISE_SUBJECT_FOCUS.tarjuma.paperBlueprint.totalMarks, 50);

  let totalMcqs = 0;
  const statusCounts = { verified: 0, unverified: 0, ambiguous: 0 };
  const originCounts = { 'curated-textbook': 0, 'inferred-heuristic': 0 };
  const stageCounts = { formative: 0, summative: 0 };
  const diffCounts = { easy: 0, medium: 0, hard: 0 };
  const flaggedSamples = [];

  for (const s of SUBJECTS) {
    assert.ok(Array.isArray(SOLVED_ANSWERS[s.id]) && SOLVED_ANSWERS[s.id].length >= 7, `${s.id} solved answers insufficient`);
    const slotCounts = [0, 0, 0, 0];
    s.mcqs.forEach((m, i) => {
      totalMcqs++;
      assert.equal(m.o.length, 4, `${s.id} #${i} must have 4 options`);
      assert.ok(Number.isInteger(m.a) && m.a >= 0 && m.a < 4, `${s.id} #${i} invalid ans`);
      assert.ok(m.why && m.why.trim().length >= 16, `${s.id} #${i} weak explanation: "${m.why}"`);
      assert.equal(new Set(m.o.map(x => x.trim().toLowerCase())).size, 4, `${s.id} #${i} duplicate option`);
      // Explanation must not cite a conflicting option letter ("Option B" when ans is A)
      const optLetterRef = /\boption\s+([A-D])\b/i.exec(m.why);
      if (optLetterRef) {
        assert.equal(optLetterRef[1].toUpperCase().charCodeAt(0) - 65, m.a, `${s.id} #${i} explanation contradicts answer index`);
      }
      // Strict separation between confirmed textbook provenance and NOVA inferred classifications
      assert.ok(m.classificationOrigin === 'curated-textbook' || m.classificationOrigin === 'inferred-heuristic', `${s.id} #${i} missing classificationOrigin`);
      if (m.classificationOrigin === 'curated-textbook') {
        assert.equal(m.verificationStatus, 'verified', `${s.id} #${i} curated item must be verified`);
        assert.ok(m.confirmedChapter && m.confirmedSlo, `${s.id} #${i} missing confirmed chapter/SLO`);
        assert.equal(m.inferredChapter, undefined, `${s.id} #${i} confirmed item must not leak inferredChapter`);
      } else {
        assert.notEqual(m.verificationStatus, 'verified', `${s.id} #${i} heuristic item must NOT be marked verified`);
        assert.ok(m.inferredChapter && m.inferredSlo && m.inferredStage && m.inferredDifficulty, `${s.id} #${i} missing inferred metadata`);
        assert.equal(m.confirmedSlo, undefined, `${s.id} #${i} heuristic item must NOT pretend confirmedSlo`);
      }
      assert.ok(typeof m.textbookRef === 'string' && m.textbookRef.trim().length > 0, `${s.id} #${i} missing textbookRef`);
      originCounts[m.classificationOrigin]++;
      statusCounts[m.verificationStatus]++;
      stageCounts[m.stage]++;
      diffCounts[m.difficulty]++;
      if (m.verificationStatus === 'ambiguous' && flaggedSamples.length < 10) {
        flaggedSamples.push(`${s.id}: ${m.q.slice(0, 64)} (${m.reviewNote ?? 'needs review'})`);
      }
      slotCounts[m.a]++;
    });
    const maxPct = Math.max(...slotCounts) / s.mcqs.length;
    assert.ok(maxPct < 0.42, `${s.id} MCQ option distribution skewed (${slotCounts.join('/')})`);
  }

  // Spot-verify canonical HSSC-II facts present accurately and tagged confirmed-verified
  const allMcqs = SUBJECTS.flatMap(s => s.mcqs);
  const findQ = (frag) => allMcqs.find(m => m.q.toLowerCase().includes(frag.toLowerCase()));
  const art2 = findQ('state religion of pakistan');
  assert.ok(art2 && /islam/i.test(art2.o[art2.a]) && art2.verificationStatus === 'verified' && art2.classificationOrigin === 'curated-textbook', '1973 Constitution Article 2 answer must be verified');
  const pairQ = findQ('pair production');
  assert.ok(pairQ && /1\.022|1\.02/.test(pairQ.o[pairQ.a]) && pairQ.verificationStatus === 'verified' && pairQ.classificationOrigin === 'curated-textbook', 'Pair production threshold must be verified at 1.022 MeV');
  const cos0 = findQ('cos 0 degrees');
  assert.ok(cos0 && cos0.o[cos0.a] === '1' && cos0.verificationStatus === 'verified' && cos0.classificationOrigin === 'curated-textbook', 'cos 0 degrees must be verified as 1');

  const verifiedPct = Math.round((originCounts['curated-textbook'] / totalMcqs) * 100);
  console.log(
    `FBISE structure & provenance check passed (${totalMcqs} MCQs across 7 HSSC-II subjects): ` +
    `curated-verified: ${originCounts['curated-textbook']} (${verifiedPct}%), heuristic-inferred/unverified: ${originCounts['inferred-heuristic']}, ` +
    `status V/U/A: ${statusCounts.verified}/${statusCounts.unverified}/${statusCounts.ambiguous}; ` +
    `formative/summative: ${stageCounts.formative}/${stageCounts.summative}; difficulty E/M/H: ${diffCounts.easy}/${diffCounts.medium}/${diffCounts.hard}. ` +
    `Note: structural separation is verified; unverified heuristic items still require specialist textbook review.`
  );
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
