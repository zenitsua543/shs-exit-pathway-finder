import test from 'node:test';
import assert from 'node:assert/strict';
import { computeScrollbarCompensation } from './scrollLock';

test('computeScrollbarCompensation calculates positive integer scrollbar gap safely', () => {
  assert.equal(computeScrollbarCompensation(1440, 1427), 13);
  assert.equal(computeScrollbarCompensation(1440, 1440), 0);
  assert.equal(computeScrollbarCompensation(390, 390), 0);
  assert.equal(computeScrollbarCompensation(100, 120), 0);
  assert.equal(computeScrollbarCompensation(Number.NaN, 100), 0);
});
