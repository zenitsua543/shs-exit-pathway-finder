import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterStrandsByFamily,
  getAllStrands,
  getStrandFamily,
  getStrandSummaryStats,
} from './directory';

test('getAllStrands returns all 10 previous curriculum strands', () => {
  const strands = getAllStrands();
  assert.equal(strands.length, 10);
  assert.deepEqual(
    strands.map((s) => s.id),
    ['abm', 'humss', 'stem', 'gas', 'he', 'ict', 'afa', 'ia', 'sports', 'arts-design'],
  );
});

test('getStrandFamily groups Academic, TVL, and Sports/Arts strands accurately', () => {
  assert.equal(getStrandFamily('abm'), 'academic');
  assert.equal(getStrandFamily('humss'), 'academic');
  assert.equal(getStrandFamily('stem'), 'academic');
  assert.equal(getStrandFamily('gas'), 'academic');
  assert.equal(getStrandFamily('he'), 'tvl');
  assert.equal(getStrandFamily('ict'), 'tvl');
  assert.equal(getStrandFamily('afa'), 'tvl');
  assert.equal(getStrandFamily('ia'), 'tvl');
  assert.equal(getStrandFamily('sports'), 'specialized');
  assert.equal(getStrandFamily('arts-design'), 'specialized');
});

test('filterStrandsByFamily filters cleanly for each tab', () => {
  assert.equal(filterStrandsByFamily('all').length, 10);
  assert.deepEqual(
    filterStrandsByFamily('academic').map((s) => s.id),
    ['abm', 'humss', 'stem', 'gas'],
  );
  assert.deepEqual(
    filterStrandsByFamily('tvl').map((s) => s.id),
    ['he', 'ict', 'afa', 'ia'],
  );
  assert.deepEqual(
    filterStrandsByFamily('specialized').map((s) => s.id),
    ['sports', 'arts-design'],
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
