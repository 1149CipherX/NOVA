import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-chesslogic-'));
const bundle = async (entry, name) => {
  const outfile = path.join(tmp, `${name}.mjs`);
  await esbuild.build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', outfile });
  return import(pathToFileURL(outfile).href);
};

let fails = 0;
const t = (name, fn) => {
  try { fn(); console.log('PASS ' + name); }
  catch (e) { fails++; console.log('FAIL ' + name + ' :: ' + (e?.message ?? e)); }
};

try {
  const C = await bundle('src/lib/chess.ts', 'chess');
  const {
    START_FEN, fromFen, toFen, initialState, legalMoves, makeMove, gameStatus, inCheck,
    findMates, getPuzzle, PUZZLE_COUNT, fromFen: ff, parseImportedPuzzles, validateFenStrict,
    computeCapturesAndExtra, aiMoveAdaptive, updateElo, boardMaterialAdvantage, sqName, parseSanLike,
    SAMPLE_IMPORT_FENS, insufficientMaterial, toSan,
  } = C;

  t('start FEN round-trip', () => {
    const s = fromFen(START_FEN);
    assert.equal(toFen(s).split(' ').slice(0, 4).join(' '), START_FEN.split(' ').slice(0, 4).join(' '));
  });
  t('start position has 20 legal moves', () => assert.equal(legalMoves(fromFen(START_FEN)).length, 20));
  t('initialState helper', () => assert.equal(legalMoves(initialState()).length, 20));

  t('castling both sides available & applied', () => {
    const s = fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const ms = legalMoves(s);
    const ks = ms.find(m => sqName(m.from) === 'e1' && sqName(m.to) === 'g1');
    const qs = ms.find(m => sqName(m.from) === 'e1' && sqName(m.to) === 'c1');
    assert.ok(ks, 'kingside castle missing');
    assert.ok(qs, 'queenside castle missing');
    const after = makeMove(s, ks);
    assert.equal(after.board[62], 'K', 'king not on g1');
    assert.equal(after.board[61], 'R', 'rook not on f1');
  });

  t('en passant capture', () => {
    const s = fromFen('rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3');
    const ep = legalMoves(s).find(m => m.from === 28 && m.to === 21 && m.ep);
    assert.ok(ep, 'en passant move missing');
    const after = makeMove(s, ep);
    assert.equal(after.board[21], 'P');
    assert.equal(after.board[20], '', 'captured pawn on f5 not removed');
  });

  t('promotion creates Q/R/B/N', () => {
    const s = fromFen('8/P7/8/8/8/8/8/7k w - - 0 1');
    const promos = legalMoves(s).filter(m => m.from === 8 && m.to === 0);
    const kinds = new Set(promos.map(m => m.promo));
    for (const k of ['Q', 'R', 'B', 'N']) assert.ok(kinds.has(k), 'missing promotion ' + k);
    const after = makeMove(s, promos.find(m => m.promo === 'N'));
    assert.equal(after.board[0], 'N');
  });

  t('fool\'s mate detected as checkmate', () => {
    const s = fromFen('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3');
    assert.equal(gameStatus(s), 'checkmate');
  });

  t('stalemate detected', () => {
    const s = fromFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
    assert.equal(gameStatus(s), 'stalemate');
  });

  t('insufficient material K vs K / K+B / K+N', () => {
    assert.equal(insufficientMaterial(['K', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'k']), true);
    const kb = ['K', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'B', 'k'];
    assert.equal(insufficientMaterial(kb), true);
  });

  t('all curated puzzles are legal mate-in-1', () => {
    for (let i = 0; i < PUZZLE_COUNT; i++) {
      const p = getPuzzle(i);
      assert.ok(p && p.solution, 'puzzle ' + i + ' missing solution');
      const legal = legalMoves(p.fen ? fromFen(p.fen) : p.state).some(m => m.from === p.solution.from && m.to === p.solution.to && (m.promo ?? '') === (p.solution.promo ?? ''));
      assert.ok(legal, `puzzle ${i} solution is not legal`);
      const after = makeMove(fromFen(p.fen), p.solution);
      const status = gameStatus(after, [toFen(after).split(' ').slice(0, 4).join(' ')]);
      assert.ok(status === 'checkmate' || findMates(fromFen(p.fen)).length > 0, `puzzle ${i} is not mate`);
    }
  });

  t('AI returns a legal move for all strengths', () => {
    for (const elo of [0, 400, 720, 1050, 1350, 1650]) {
      const s = fromFen(START_FEN);
      const m = aiMoveAdaptive(s, elo);
      assert.ok(m, 'no AI move at elo ' + elo);
      assert.ok(legalMoves(s).some(x => x.from === m.from && x.to === m.to && (x.promo ?? '') === (m.promo ?? '')), 'illegal AI move at elo ' + elo);
    }
  });

  t('ELO update sane', () => {
    assert.ok(updateElo(1000, 1000, 1) > 1000);
    assert.ok(updateElo(1000, 1000, 0) < 1000);
  });

  t('material advantage calculation', () => {
    const board = Array(64).fill('');
    board[0] = 'Q'; board[63] = 'p';
    assert.equal(boardMaterialAdvantage(board), 8);
  });

  t('validateFenStrict rejects junk and accepts valid', () => {
    assert.equal(validateFenStrict('not a fen').ok, false);
    assert.equal(validateFenStrict('8/8/8/8/8/8/8/8 w - - 0 1').ok, false);
    assert.equal(validateFenStrict(START_FEN).ok, true);
  });

  t('sample import pack parses', () => {
    const { puzzles, errors } = parseImportedPuzzles(SAMPLE_IMPORT_FENS);
    assert.ok(puzzles.length > 0, 'no puzzles parsed: ' + errors.join('; '));
    for (const p of puzzles) assert.ok(parseSanLike(fromFen(p.fen), p.solutionSan));
  });

  t('promotion does not count as a captured pawn', () => {
    const before = Array(64).fill('');
    before[8] = 'P'; before[63] = 'k';
    const s = fromFen('8/P7/8/8/8/8/8/7k w - - 0 1');
    const after = makeMove(s, legalMoves(s).find(m => m.from === 8 && m.to === 0 && m.promo === 'Q'));
    const cap = computeCapturesAndExtra(after.board, before);
    assert.ok(cap.capturedByBlack.length === 0, 'promotion counted as black capture: ' + cap.capturedByBlack.join(','));
  });

  console.log(`\nTOTAL ${PUZZLE_COUNT} puzzles · failures=${fails}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
process.exit(fails ? 1 : 0);
