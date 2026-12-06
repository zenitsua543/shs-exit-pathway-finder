import test from 'node:test';
import assert from 'node:assert/strict';
import { INSTITUTIONS } from '../data/institutions';
import { TESDA_PROGRAMS } from '../data/tesda';
import {
  WORK_AND_BUSINESS_OPPORTUNITIES,
  filterWorkBusinessOpportunities,
} from '../data/workAndBusiness';
import { buildRouteHash, getAllPrograms, parseRouteHash } from './directory';
import {
  estimateMonthlyFamilyBudget,
  parseSavedEntryId,
  resolveShortlistCompareRow,
} from './pathwaysExtras';

test('parseRouteHash and buildRouteHash support #/work-business with exit and track filters', () => {
  assert.deepEqual(parseRouteHash('#/work-business'), { view: 'work-business' });
  assert.deepEqual(
    parseRouteHash('#/work-business?exit=employment&track=ict'),
    { view: 'work-business', exitType: 'employment', strandId: 'ict' },
  );
  assert.deepEqual(
    parseRouteHash('#/work-business?exit=entrepreneurship&track=abm'),
    { view: 'work-business', exitType: 'entrepreneurship', strandId: 'abm' },
  );
  assert.equal(
    buildRouteHash({
      view: 'work-business',
      exitType: 'employment',
      strandId: 'stem',
    }),
    '#/work-business?exit=employment&track=stem',
  );
});

test('filterWorkBusinessOpportunities filters across exitType, province, strand, and query', () => {
  assert.ok(WORK_AND_BUSINESS_OPPORTUNITIES.length >= 10);
  const bataanBiz = filterWorkBusinessOpportunities({
    exitType: 'entrepreneurship',
    province: 'Bataan',
  });
  assert.ok(bataanBiz.length > 0);
  assert.ok(
    bataanBiz.every(
      (item) =>
        item.exitType === 'entrepreneurship' && item.province === 'Bataan',
    ),
  );

  const clarkMatches = filterWorkBusinessOpportunities({ query: 'Clark' });
  assert.ok(clarkMatches.some((item) => item.municipality.includes('Clark')));
});

test('Ladderized Education Program metadata exists on key institutions and TESDA courses', () => {
  assert.equal(INSTITUTIONS.bpsu.ladderizedTrack?.isLadderized, true);
  assert.equal(INSTITUTIONS.psu.ladderizedTrack?.isLadderized, true);
  assert.equal(INSTITUTIONS['pwu-bataan'].ladderizedTrack?.isLadderized, true);

  const lepCourses = TESDA_PROGRAMS.filter(
    (c) => c.ladderizedTrack?.isLadderized,
  );
  assert.ok(lepCourses.length >= 4);
  assert.ok(lepCourses.some((c) => c.id === 'tesda-diploma-eet'));
});

test('parseSavedEntryId, resolveShortlistCompareRow, and estimateMonthlyFamilyBudget handle College, TESDA, and Work entries', () => {
  const sampleProgram = getAllPrograms().find((p) =>
    p.offerings.some((o) => o.institutionId === 'bpsu'),
  );
  assert.ok(sampleProgram, 'Expected at least one BPSU-offered program');

  assert.deepEqual(parseSavedEntryId(sampleProgram.id), {
    kind: 'program',
    rawId: sampleProgram.id,
  });
  assert.deepEqual(parseSavedEntryId('tesda:tesda-cookery-nc2'), {
    kind: 'tesda',
    rawId: 'tesda-cookery-nc2',
  });
  assert.deepEqual(parseSavedEntryId('work:work-fab-mariveles'), {
    kind: 'work',
    rawId: 'work-fab-mariveles',
  });

  const collegeRow = resolveShortlistCompareRow({
    entryId: sampleProgram.id,
    customOrigin: '',
    selectedPresetId: 'abucay',
    selectedSchoolByProgram: { [sampleProgram.id]: 'bpsu' },
  });
  const tesdaRow = resolveShortlistCompareRow({
    entryId: 'tesda:tesda-css-nc2',
    customOrigin: '',
    selectedPresetId: 'abucay',
  });
  const workRow = resolveShortlistCompareRow({
    entryId: 'work:work-fab-mariveles',
    customOrigin: '',
    selectedPresetId: 'abucay',
  });

  assert.ok(collegeRow && collegeRow.kind === 'program');
  assert.equal(collegeRow.monthlyTuitionMinPhp, 0);
  assert.ok(tesdaRow && tesdaRow.kind === 'tesda');
  assert.ok(tesdaRow.commutePlan !== undefined);
  assert.ok(workRow && workRow.kind === 'work');
  assert.ok(workRow.earningNote && workRow.earningNote.length > 0);

  const summary = estimateMonthlyFamilyBudget([collegeRow, tesdaRow, workRow]);
  assert.equal(summary.itemCount, 3);
  assert.ok(summary.minMonthlyOutOfPocketPhp >= 0);
  assert.ok(
    summary.maxMonthlyOutOfPocketPhp >= summary.minMonthlyOutOfPocketPhp,
  );
  assert.equal(summary.earningNotes.length, 1);
});
