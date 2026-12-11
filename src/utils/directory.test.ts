import test from 'node:test';
import assert from 'node:assert/strict';
import { SHS_CLUSTERS } from '../data/curriculum';
import {
  filterStrandsByFamily,
  getAllPrograms,
  getAllStrands,
  getCategoryShortLabel,
  getClusterShortName,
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

test('getClusterShortName returns concise single-line labels for all 15 clusters', () => {
  assert.equal(SHS_CLUSTERS.length, 15);
  for (const cluster of SHS_CLUSTERS) {
    const enLabel = getClusterShortName(cluster.id, 'en');
    const filLabel = getClusterShortName(cluster.id, 'fil');
    assert.ok(enLabel.length > 0 && enLabel.length <= 24, `EN label too long: ${enLabel}`);
    assert.ok(filLabel.length > 0 && filLabel.length <= 24, `FIL label too long: ${filLabel}`);
  }
  assert.equal(getClusterShortName('business-entrepreneurship', 'en'), 'Business & Entrep');
  assert.equal(getClusterShortName('arts-social-sciences-humanities', 'en'), 'Arts & Humanities');
});

test('getCategoryShortLabel produces concise labels for all directory categories', () => {
  const uniqueCategories = new Set(getAllPrograms().map((p) => p.category));
  for (const category of uniqueCategories) {
    const short = getCategoryShortLabel(category);
    assert.ok(short.length > 0 && short.length <= 24, `Category short label too long: ${short}`);
  }
  assert.equal(getCategoryShortLabel('Accountancy and Finance'), 'Accountancy');
  assert.equal(getCategoryShortLabel('Business, Trade, and Management'), 'Business & Mgmt');
  assert.equal(getCategoryShortLabel('Hospitality and Tourism'), 'Hospitality');
  assert.equal(getCategoryShortLabel('Custom Unmapped Category'), 'Custom Unmapped Category');
});

import { LANDING_SUMMARY_COUNTS } from '../data/projectInfo';
import { TESDA_PROGRAMS } from '../data/tesda';
import { shouldSkipBackgroundPreload } from './routePreload';

test('LANDING_SUMMARY_COUNTS matches live course, TESDA, and career counts', () => {
  assert.equal(LANDING_SUMMARY_COUNTS.courseProfileCount, getAllPrograms().length);
  assert.equal(LANDING_SUMMARY_COUNTS.tesdaQualificationCount, TESDA_PROGRAMS.length);
  const careerCount = new Set(TESDA_PROGRAMS.flatMap((p) => p.careerPaths)).size;
  assert.equal(LANDING_SUMMARY_COUNTS.careerPathCount, careerCount);
});

test('shouldSkipBackgroundPreload skips slow connections and saveData', () => {
  assert.equal(shouldSkipBackgroundPreload(undefined), false);
  assert.equal(shouldSkipBackgroundPreload({ saveData: true, effectiveType: '4g' }), true);
  assert.equal(shouldSkipBackgroundPreload({ saveData: false, effectiveType: 'slow-2g' }), true);
  assert.equal(shouldSkipBackgroundPreload({ saveData: false, effectiveType: '2g' }), true);
  assert.equal(shouldSkipBackgroundPreload({ saveData: false, effectiveType: '3g' }), false);
  assert.equal(shouldSkipBackgroundPreload({ saveData: false, effectiveType: '4g' }), false);
});
