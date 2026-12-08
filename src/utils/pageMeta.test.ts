import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllPrograms } from './directory';
import {
  buildRecentlyViewedItem,
  getPageTitle,
  mergeRecentlyViewed,
} from './pageMeta';

test('getPageTitle returns descriptive route-specific titles', () => {
  const [sampleProgram] = getAllPrograms();
  assert.match(getPageTitle({ view: 'home' }), /^SHS Exit/);
  assert.match(getPageTitle({ view: 'tracks' }), /Strengthened SHS Tracks/);
  assert.match(getPageTitle({ view: 'universities' }), /Bataan & Pampanga Schools/);
  assert.match(
    getPageTitle({ view: 'universities', institutionId: 'bpsu' }),
    /Bataan Peninsula State University/,
  );
  assert.match(
    getPageTitle({ view: 'program-detail', programId: sampleProgram.id }),
    new RegExp(sampleProgram.name.slice(0, 12)),
  );
  assert.match(getPageTitle({ view: 'tesda' }), /TESDA/);
  assert.match(getPageTitle({ view: 'work-business' }), /Work & Business/);
  assert.match(getPageTitle({ view: 'about' }), /About Project/);
});

test('buildRecentlyViewedItem tracks detail routes and ignores top-level pages', () => {
  const [sampleProgram] = getAllPrograms();
  assert.equal(buildRecentlyViewedItem({ view: 'home' }), null);
  assert.equal(buildRecentlyViewedItem({ view: 'tracks' }), null);
  assert.equal(buildRecentlyViewedItem({ view: 'universities' }), null);

  const courseItem = buildRecentlyViewedItem(
    { view: 'program-detail', programId: sampleProgram.id },
    1000,
  );
  assert.ok(courseItem);
  assert.equal(courseItem.id, `course:${sampleProgram.id}`);
  assert.equal(courseItem.title, sampleProgram.name);

  const schoolItem = buildRecentlyViewedItem(
    { view: 'universities', institutionId: 'bpsu', tab: 'school-detail' },
    2000,
  );
  assert.ok(schoolItem);
  assert.equal(schoolItem.id, 'school:bpsu');
});

test('mergeRecentlyViewed deduplicates, prepends most recent, and caps length', () => {
  const [progA, progB] = getAllPrograms();
  const a = buildRecentlyViewedItem({ view: 'program-detail', programId: progA.id }, 1)!;
  const b = buildRecentlyViewedItem({ view: 'program-detail', programId: progB.id }, 2)!;
  const c = buildRecentlyViewedItem({ view: 'universities', institutionId: 'bpsu' }, 3)!;

  let list = mergeRecentlyViewed([], a, 2);
  list = mergeRecentlyViewed(list, b, 2);
  assert.deepEqual(
    list.map((i) => i.id),
    [b.id, a.id],
  );

  // Re-visiting 'a' brings it to top; adding 'c' drops oldest beyond cap=2
  list = mergeRecentlyViewed(list, a, 2);
  list = mergeRecentlyViewed(list, c, 2);
  assert.deepEqual(
    list.map((i) => i.id),
    [c.id, a.id],
  );
});
