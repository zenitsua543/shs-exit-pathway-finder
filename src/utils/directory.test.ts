import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterStrandsByFamily,
  getAllStrands,
  getStrandFamily,
  getStrandSummaryStats,
} from './directory';

test('getAllStrands returns all 6 previous curriculum strands', () => {
  const strands = getAllStrands();
  assert.equal(strands.length, 6);
  assert.deepEqual(
    strands.map((s) => s.id),
    ['abm', 'humss', 'stem', 'he', 'ict', 'sports'],
  );
});

test('getStrandFamily groups Academic, TVL, and Sports strands accurately', () => {
  assert.equal(getStrandFamily('abm'), 'academic');
  assert.equal(getStrandFamily('humss'), 'academic');
  assert.equal(getStrandFamily('stem'), 'academic');
  assert.equal(getStrandFamily('he'), 'tvl');
  assert.equal(getStrandFamily('ict'), 'tvl');
  assert.equal(getStrandFamily('sports'), 'sports');
});

test('filterStrandsByFamily filters cleanly for each tab', () => {
  assert.equal(filterStrandsByFamily('all').length, 6);
  assert.deepEqual(
    filterStrandsByFamily('academic').map((s) => s.id),
    ['abm', 'humss', 'stem'],
  );
  assert.deepEqual(
    filterStrandsByFamily('tvl').map((s) => s.id),
    ['he', 'ict'],
  );
  assert.deepEqual(
    filterStrandsByFamily('sports').map((s) => s.id),
    ['sports'],
  );
});

test('getStrandSummaryStats reports positive courses, TESDA counts, and top categories', () => {
  for (const strand of getAllStrands()) {
    const stats = getStrandSummaryStats(strand.id);
    assert.ok(stats.courseCount > 0, `Expected courses for ${strand.id}`);
    assert.ok(stats.tesdaCount > 0, `Expected TESDA entries for ${strand.id}`);
    assert.ok(
      stats.topCategories.length >= 1 && stats.topCategories.length <= 3,
      `Expected 1-3 preview categories for ${strand.id}`,
    );
  }
});
