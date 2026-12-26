import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const BR = createRequire(import.meta.url)('../renamer.js');

test('splitPath preserves dotfiles and directory segments', () => {
  assert.deepEqual(BR.splitPath('.gitignore'), { dir: '', base: '.gitignore', stem: '.gitignore', ext: '' });
  assert.deepEqual(BR.splitPath('sub/dir/photo.JPG'), { dir: 'sub/dir/', base: 'photo.JPG', stem: 'photo', ext: '.JPG' });
  assert.deepEqual(BR.splitPath('win\\path\\notes.v1.txt'), { dir: 'win/path/', base: 'notes.v1.txt', stem: 'notes.v1', ext: '.txt' });
});

test('replace rule supports literal, regex, scope, and safe invalid regex recovery', () => {
  const items = [{ id: '1', path: 'IMG_001.JPG' }, { id: '2', path: 'IMG_002.JPG' }];
  const r1 = BR.createRule('replace', { find: 'IMG_', replace: 'trip-', scope: 'stem' });
  const res1 = BR.evaluateBatch(items, [r1]);
  assert.equal(res1.stats.blocked, false);
  assert.deepEqual(res1.rows.map(r => r.newName), ['trip-001.JPG', 'trip-002.JPG']);

  const r2 = BR.createRule('replace', { find: '(\\d+)', replace: 'p$1', regex: true, scope: 'stem' });
  const res2 = BR.evaluateBatch(items, [r2]);
  assert.deepEqual(res2.rows.map(r => r.newName), ['IMG_p001.JPG', 'IMG_p002.JPG']);

  const r3 = BR.createRule('replace', { find: 'JPG', replace: 'jpeg', scope: 'ext' });
  const res3 = BR.evaluateBatch(items, [r3]);
  assert.deepEqual(res3.rows.map(r => r.newName), ['IMG_001.jpeg', 'IMG_002.jpeg']);

  const bad = BR.createRule('replace', { find: '[unclosed', replace: 'x', regex: true });
  const resBad = BR.evaluateBatch(items, [bad]);
  assert.equal(resBad.stats.ruleErrors, 1);
  assert.equal(resBad.stats.blocked, true);
  assert.deepEqual(resBad.rows.map(r => r.newName), ['IMG_001.JPG', 'IMG_002.JPG']);
});

test('affix, sequence zero-padding, date prefix, and case cleanup chain accurately', () => {
  const fixedNow = Date.UTC(2026, 4, 9, 12, 0, 0);
  const items = [
    { id: '1', path: '  Hello   World .JPG', lastModified: Date.UTC(2025, 11, 31, 12, 0, 0) },
    { id: '2', path: 'Second   Shot.JPG', lastModified: fixedNow }
  ];
  const rules = [
    BR.createRule('case', { mode: 'trim-spaces', extCase: 'lower', scope: 'stem' }),
    BR.createRule('replace', { find: ' ', replace: '-', scope: 'stem' }),
    BR.createRule('case', { mode: 'lower', extCase: 'keep', scope: 'stem' }),
    BR.createRule('affix', { prefix: 'kyoto_', suffix: '', scope: 'stem' }),
    BR.createRule('date', { position: 'prefix', source: 'mtime', format: 'YYYYMMDD', separator: '_' }),
    BR.createRule('sequence', { position: 'suffix', start: 10, step: 5, pad: 3, separator: '_' })
  ];
  const res = BR.evaluateBatch(items, rules, { now: fixedNow });
  assert.equal(res.stats.blocked, false);
  assert.equal(res.rows[0].newName, '20251231_kyoto_hello-world_010.jpg');
  assert.equal(res.rows[1].newName, '20260509_kyoto_second-shot_015.jpg');
});

test('conflict detection catches case-insensitive duplicates and unchanged collisions', () => {
  const items = [
    { id: '1', path: 'alpha.txt' },
    { id: '2', path: 'ALPHA.txt' },
    { id: '3', path: 'sub/alpha.txt' }
  ];
  const res = BR.evaluateBatch(items, []);
  assert.equal(res.stats.conflicts, 2);
  assert.equal(res.stats.blocked, true);
  assert.equal(res.rows[0].conflict, true);
  assert.equal(res.rows[1].conflict, true);
  assert.equal(res.rows[2].conflict, false);

  const collideUnchanged = [
    { id: '1', path: 'a.txt' },
    { id: '2', path: 'b.txt' }
  ];
  const res2 = BR.evaluateBatch(collideUnchanged, [BR.createRule('replace', { find: 'a', replace: 'b' })]);
  assert.equal(res2.stats.conflicts, 2);
  assert.equal(res2.stats.blocked, true);
});

test('validateFileName blocks OS illegal characters, trailing dots/spaces, and reserved names', () => {
  assert.ok(BR.validateFileName('bad:name.txt').includes('invalidChar'));
  assert.ok(BR.validateFileName('bad*name.txt').includes('invalidChar'));
  assert.ok(BR.validateFileName('trail.').includes('trailingChar'));
  assert.ok(BR.validateFileName('CON.txt').includes('reserved'));
  assert.ok(BR.validateFileName('lpt1.log').includes('reserved'));
  assert.ok(BR.validateFileName('').includes('empty'));
  assert.ok(BR.validateFileName('a'.repeat(260) + '.txt').includes('tooLong'));
  assert.deepEqual(BR.validateFileName('safe_name-01.jpg'), []);
  // POSIX allows ':' and Windows reserved names
  assert.deepEqual(BR.validateFileName('CON.txt', 'posix'), []);
  assert.deepEqual(BR.validateFileName('note:1.txt', 'posix'), []);
});

test('two-phase safe rename plan handles cyclic swaps and case-only renames', () => {
  const swapRows = [
    { dir: '', oldName: 'a.jpg', newName: 'b.jpg', oldPath: 'a.jpg', newPath: 'b.jpg' },
    { dir: '', oldName: 'b.jpg', newName: 'a.jpg', oldPath: 'b.jpg', newPath: 'a.jpg' }
  ];
  const plan = BR.planSafeRenames(swapRows);
  assert.equal(plan.twoPhase, true);
  assert.equal(plan.ops.length, 4);

  const caseRows = [
    { dir: '', oldName: 'Photo.JPG', newName: 'photo.jpg', oldPath: 'Photo.JPG', newPath: 'photo.jpg' }
  ];
  const casePlan = BR.planSafeRenames(caseRows);
  assert.equal(casePlan.twoPhase, true);
  assert.equal(casePlan.ops.length, 2);

  // Undo round-trip simulation
  const fsState = new Set(['a.jpg', 'b.jpg']);
  for (const op of plan.ops) {
    assert.ok(fsState.has(op.oldPath), 'missing ' + op.oldPath);
    assert.ok(!fsState.has(op.newPath), 'collision ' + op.newPath);
    fsState.delete(op.oldPath);
    fsState.add(op.newPath);
  }
  assert.deepEqual([...fsState].sort(), ['a.jpg', 'b.jpg']);

  const undoPlan = BR.planSafeRenames(BR.invertRows(swapRows));
  assert.equal(undoPlan.twoPhase, true);
  assert.equal(undoPlan.ops.length, 4);
});

test('script generators emit safe escaping for ps1, bat, and sh plus undo scripts', () => {
  const rows = [
    { dir: 'sub/', oldName: "it's [01] 100%.txt", newName: "its_01_100%.txt", oldPath: "sub/it's [01] 100%.txt", newPath: 'sub/its_01_100%.txt' }
  ];
  const ps1 = BR.generateScript(rows, 'ps1', { dateLabel: '2026-12-26' });
  assert.ok(ps1.startsWith('\uFEFF'), 'ps1 should include UTF-8 BOM');
  assert.ok(ps1.includes('-LiteralPath'));
  assert.ok(ps1.includes("'sub/it''s [01] 100%.txt'"));

  const bat = BR.generateScript(rows, 'bat', { dateLabel: '2026-12-26' });
  assert.ok(bat.includes('chcp 65001 >nul'));
  assert.ok(bat.includes('ren "sub\\it\'s [01] 100%%.txt" "its_01_100%%.txt"'));

  const sh = BR.generateScript(rows, 'sh', { dateLabel: '2026-12-26' });
  assert.ok(sh.includes("#!/usr/bin/env sh"));
  assert.ok(sh.includes("'./sub/it'\\''s [01] 100%.txt'"));

  const undoSh = BR.generateScript(rows, 'sh', { undo: true, dateLabel: '2026-12-26' });
  assert.ok(undoSh.includes('(UNDO)'));
  assert.ok(undoSh.includes("mv -- './sub/its_01_100%.txt' './sub/it'\\''s [01] 100%.txt'"));
});

test('sanitizeRules recovers cleanly from corrupted storage values', () => {
  assert.equal(BR.sanitizeRules(null).length, 1);
  assert.equal(BR.sanitizeRules('bad').length, 1);
  assert.equal(BR.sanitizeRules([{ type: 'unknown' }]).length, 1);
  const clean = BR.sanitizeRules([{ type: 'sequence', start: -5, pad: 99, step: 0 }]);
  assert.equal(clean[0].start, 0);
  assert.equal(clean[0].pad, 8);
  assert.equal(clean[0].step, 1);
});

test('diffSegments isolates minimal changed substring', () => {
  assert.deepEqual(
    BR.diffSegments('IMG_001.jpg', 'trip_001.jpg'),
    { prefix: '', oldMid: 'IMG', newMid: 'trip', suffix: '_001.jpg' }
  );
  assert.deepEqual(
    BR.diffSegments('same.txt', 'same.txt'),
    { prefix: 'same.txt', oldMid: '', newMid: '', suffix: '' }
  );
});

test('natural sort orders file2 before file10', () => {
  const sorted = BR.sortItems([{ path: 'file10.txt' }, { path: 'file2.txt' }, { path: 'file1.txt' }], 'name-asc');
  assert.deepEqual(sorted.map(x => x.path), ['file1.txt', 'file2.txt', 'file10.txt']);
});
