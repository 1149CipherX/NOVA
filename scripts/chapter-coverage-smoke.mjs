// Chapter-wise Coverage Audit across all 7 HSSC-II ICS subjects
// (CS, Physics, Math, Pakistan Studies, English, Urdu, Tarjuma-tul-Quran).
import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'url';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-chapters-'));
try {
  const bundle = async (entry, name) => {
    const outfile = path.join(tmp, `${name}.mjs`);
    await esbuild.build({
      entryPoints: [entry],
      bundle: true,
      platform: 'node',
      format: 'esm',
      outfile,
    });
    return import(pathToFileURL(outfile).href);
  };

  const { buildSubjectChapterIndex } = await bundle('src/lib/chapterOrganizer.ts', 'organizer');
  const { SUBJECTS } = await bundle('src/data/subjects/study.ts', 'study');
  const { SOLVED_ANSWERS } = await bundle('src/data/subjects/solvedAnswers.ts', 'solved');
  const { CHAPTER_GRAPHS } = await bundle('src/data/subjects/chapterGraphs.ts', 'graphs');

  const minMcqsBySubject = {
    cs: 6,
    physics: 6,
    math: 6,
    pakstudies: 6,
    urdu: 6,
    english: 4,
    tarjuma: 4,
  };
  let totalBucketsChecked = 0;

  for (const subject of SUBJECTS) {
    const graphs = CHAPTER_GRAPHS.filter(g => g.subjectId === subject.id);
    const solved = SOLVED_ANSWERS[subject.id] ?? [];
    const index = buildSubjectChapterIndex(subject, graphs, solved);
    const minMcq = minMcqsBySubject[subject.id] ?? 4;

    assert.ok(index.buckets.length >= 4, `${subject.id} should have >= 4 canonical buckets`);

    for (const bucket of index.buckets) {
      totalBucketsChecked++;
      const data = index.byKey.get(bucket.key);
      assert.ok(data, `${subject.id} missing bucket data for ${bucket.key}`);
      assert.ok(data.mcqs.length >= minMcq, `${subject.id} [${bucket.key}:${bucket.title}] expected >= ${minMcq} MCQs, got ${data.mcqs.length}`);
      assert.ok(data.shortQ.length >= 2, `${subject.id} [${bucket.key}:${bucket.title}] expected >= 2 Short Qs, got ${data.shortQ.length}`);
      assert.ok(data.longQ.length >= 1, `${subject.id} [${bucket.key}:${bucket.title}] expected >= 1 Long Q, got ${data.longQ.length}`);
      assert.ok(data.solved.length >= 1, `${subject.id} [${bucket.key}:${bucket.title}] expected >= 1 Solved answer, got ${data.solved.length}`);
      assert.ok(data.graphs.length >= 1, `${subject.id} [${bucket.key}:${bucket.title}] expected >= 1 Concept Graph, got ${data.graphs.length}`);
    }
  }

  console.log(`Chapter-wise coverage passed: all ${totalBucketsChecked} canonical chapters/sections across all 7 HSSC-II subjects (cs, physics, math, pakstudies, english, urdu, tarjuma) satisfy MCQ, Short Q, Long Q, Solved Answer, and Concept Graph thresholds (${CHAPTER_GRAPHS.length} total graphs).`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
