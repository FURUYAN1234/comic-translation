import assert from 'node:assert/strict';
import test from 'node:test';
import { findClippedComicEdges, paddedComicFrame } from './comic-framing.js';

test('pads an A4 manuscript to the provider canvas while retaining every source pixel', () => {
  assert.deepEqual(paddedComicFrame(2240, 3168, 1024, 1536), {
    width: 2240, height: 3360, x: 0, y: 96,
  });
  assert.deepEqual(paddedComicFrame(1024, 1536, 1024, 1536), {
    width: 1024, height: 1536, x: 0, y: 0,
  });
});

test('flags a cut edge only when its corresponding source edge had a margin', () => {
  const margins = { left: 0, right: 0, top: 0, bottom: 0 };
  const clipped = { ...margins, right: 0.2559 };
  assert.deepEqual(findClippedComicEdges(margins, clipped, true), ['right']);
  assert.deepEqual(findClippedComicEdges(margins, margins, true), []);
  assert.deepEqual(findClippedComicEdges({ ...margins, left: 0.45 }, clipped, true), []);
  assert.deepEqual(findClippedComicEdges({ ...margins, left: 0.45 }, clipped, false), ['right']);
});
