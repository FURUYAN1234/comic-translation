import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewAndRepairComic } from '../src/lib/comic-review.js';

const rows = [
  { panel: '1コマ目', type: 'dialogue', original: '明日ね', translated: 'See you today' },
  { panel: '1コマ目', type: 'dialogue', original: 'はい', translated: 'Yes', reviewLocked: true },
];
const clear = { verdict: 'pass', issues: [] };
const wrong = { kind: 'translation', row: 1, location: '下の吹き出し', evidence: '明日は tomorrow', translated: 'See you tomorrow' };
const missing = { kind: 'missing', location: '左下の看板', evidence: '原画の看板には営業中とある', panel: '1コマ目', type: 'other', original: '営業中', translated: 'Open' };
const lettering = { kind: 'lettering', row: 2, location: '上の吹き出し', evidence: '訳文 Yes が描かれていない' };
const art = { kind: 'art', location: '中央の人物', evidence: '中央の人物が消えている' };

function scenario(reports, overrides = {}) {
  const reviews = [];
  const repairs = [];
  return {
    reviews, repairs,
    result: reviewAndRepairComic({
      initial: { image: 'first' }, rows,
      inspect: (candidate, expected, previous, issues) => {
        reviews.push({ candidate, expected, previous, issues });
        return reports[reviews.length - 1];
      },
      repair: (plan) => { repairs.push(plan); return { image: 'repaired' }; },
      ...overrides,
    }),
  };
}

test('passes a clean translation without spending a second image request', async () => {
  const task = scenario([clear]);
  assert.equal((await task.result).status, 'passed');
  assert.equal(task.repairs.length, 0);
});

test('repairs a wrong translation, an omitted source inscription and incorrect lettering together, then rechecks', async () => {
  const task = scenario([{ verdict: 'fail', issues: [wrong, missing, lettering] }, clear]);
  const result = await task.result;
  assert.equal(result.status, 'repaired');
  assert.equal(result.candidate.image, 'repaired');
  assert.deepEqual(result.rows.map(row => row.translated), ['See you tomorrow', 'Yes', 'Open']);
  assert.equal(task.repairs.length, 1);
  assert.equal(task.repairs[0].fromOriginal, false);
  assert.equal(task.reviews[1].previous.image, 'first');
  assert.match(task.repairs[0].instructions.join('\n'), /See you tomorrow/);
});

test('keeps the initial image and matching rows when a full-page art retry causes a new defect', async () => {
  const task = scenario([{ verdict: 'fail', issues: [art, wrong] }, { verdict: 'fail', issues: [lettering] }]);
  const result = await task.result;
  assert.equal(task.repairs[0].fromOriginal, true);
  assert.equal(result.status, 'unresolved');
  assert.equal(result.candidate.image, 'first');
  assert.deepEqual(result.rows, rows);
  assert.equal(task.repairs.length, 1);
});

test('requires visual evidence and a valid row, and preserves manually approved translations', async () => {
  for (const report of [null, { verdict: 'pass', issues: [wrong] }, { verdict: 'uncertain', issues: [] },
    { verdict: 'fail', issues: [{ ...wrong, evidence: '' }] },
    { verdict: 'fail', issues: [{ ...wrong, row: 9 }] },
    { verdict: 'fail', issues: [{ ...wrong, row: 2 }] }]) {
    const task = scenario([report]);
    assert.equal((await task.result).status, 'unverified');
    assert.equal(task.repairs.length, 0);
  }
});

test('keeps the initial output on a review outage, but propagates cancellation', async () => {
  const failure = new Error('unavailable');
  const task = scenario([], { inspect: () => { throw failure; } });
  assert.equal((await task.result).candidate.image, 'first');
  assert.equal((await task.result).status, 'unverified');
  const cancelled = new AbortController();
  const stopped = scenario([{ verdict: 'fail', issues: [wrong] }], {
    signal: cancelled.signal,
    inspect: () => { cancelled.abort(); return { verdict: 'fail', issues: [wrong] }; },
  });
  await assert.rejects(stopped.result, { code: 'CANCELLED' });
  assert.equal(stopped.repairs.length, 0);
});

test('erases stray lettering without restoring a manually cleared translation', async () => {
  const task = scenario([{ verdict: 'fail', issues: [{ ...lettering, evidence: '消去指定の文字が残っている' }] }, clear], {
    rows: [rows[0], { ...rows[1], translated: '' }],
  });
  const result = await task.result;
  assert.equal(result.status, 'repaired');
  assert.equal(result.rows[1].translated, '');
  assert.match(task.repairs[0].instructions[0], /Erase only the lettering/);
});

test('a localized lettering defect targets a bounded region and stays explicit in the recheck', async () => {
  const issue = { ...lettering, bounds: [740, 255, 62, 34] };
  const task = scenario([{ verdict: 'fail', issues: [issue] }, clear]);
  assert.equal((await task.result).status, 'repaired');
  const [left, top, right, bottom] = task.repairs[0].region;
  assert.ok(left <= 740 && top <= 255 && right >= 802 && bottom >= 289);
  assert.ok((right - left) * (bottom - top) < 160_000);
  assert.deepEqual(task.reviews[1].issues, [issue]);
});

test('art damage, invalid coordinates and distant issues do not constrain repair to a crop', async () => {
  const located = { ...lettering, bounds: [740, 255, 62, 34] };
  for (const issues of [[located, art], [{ ...located, bounds: [980, 255, 62, 34] }],
    [located, { ...wrong, bounds: [70, 780, 62, 34] }]]) {
    const task = scenario([{ verdict: 'fail', issues }, clear]);
    await task.result;
    assert.equal(task.repairs[0].region, null);
  }
});

test('preserves the verified recheck findings when declining a repair', async () => {
  const task = scenario([{ verdict: 'fail', issues: [wrong] }, { verdict: 'fail', issues: [lettering] }]);
  const result = await task.result;
  assert.equal(result.status, 'unresolved');
  assert.deepEqual(result.issues, [wrong]);
  assert.deepEqual(result.remainingIssues, [lettering]);
});
