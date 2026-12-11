import test from 'node:test';
import assert from 'node:assert/strict';
import { toggleFooterElementMap, toggleSavedProgramId } from './lightHelpers';

test('toggleFooterElementMap toggles an element ON and OFF deterministically', () => {
  const initial: Record<string, boolean> = {};

  const afterFirstTap = toggleFooterElementMap(initial, 'pyro');
  assert.equal(Boolean(afterFirstTap.pyro), true);
  assert.equal(Object.keys(afterFirstTap).length, 1);

  const afterSecondTap = toggleFooterElementMap(afterFirstTap, 'pyro');
  assert.equal(Boolean(afterSecondTap.pyro), false);
  assert.equal('pyro' in afterSecondTap, false);

  const afterHydro = toggleFooterElementMap(afterSecondTap, 'hydro');
  const afterGeo = toggleFooterElementMap(afterHydro, 'geo');
  assert.equal(afterGeo.hydro, true);
  assert.equal(afterGeo.geo, true);

  const afterHydroOff = toggleFooterElementMap(afterGeo, 'hydro');
  assert.equal(Boolean(afterHydroOff.hydro), false);
  assert.equal(afterHydroOff.geo, true);
});

test('toggleSavedProgramId adds, moves, and removes saved IDs cleanly', () => {
  const step1 = toggleSavedProgramId([], 'prog-a');
  assert.deepEqual(step1, ['prog-a']);
  const step2 = toggleSavedProgramId(step1, 'prog-a');
  assert.deepEqual(step2, []);
});
