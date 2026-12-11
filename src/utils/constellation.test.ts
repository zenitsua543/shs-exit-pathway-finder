import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONSTELLATION_CATEGORY_IDS,
  EMBLEM_CENTER,
  SKY_SECTORS,
  STAR_ORBIT_RADII,
  easeCosine01,
  easeInOutQuad01,
  easeOutCubic01,
  easeSmootherStep01,
  expApproach,
  fadeSine01,
  getAllSkySlots,
  getCategoryNodeItems,
  getNearestSkySectorIndex,
  getNearestTopStarIndex,
  getPointerAngleDeg,
  getSkySectorEdges,
  getTargetRotationForStar,
  pointOnTiltedEllipse,
  stepLinearProgress,
  stepWheelInertia,
  wrapAngleDelta,
} from './constellation';

test('wrapAngleDelta always returns shortest signed angle in [-180, 180]', () => {
  assert.equal(wrapAngleDelta(0, 90), 90);
  assert.equal(wrapAngleDelta(350, 10), 20);
  assert.equal(wrapAngleDelta(10, 350), -20);
  assert.equal(wrapAngleDelta(180, -180), 0);
});

test('getPointerAngleDeg returns clockwise compass degrees around center (0 = top)', () => {
  assert.equal(getPointerAngleDeg(0, -100), 0);
  assert.equal(getPointerAngleDeg(100, 0), 90);
  assert.equal(getPointerAngleDeg(0, 100), 180);
  assert.equal(getPointerAngleDeg(-100, 0), 270);
});

test('stepWheelInertia advances wheel angle and decays velocity smoothly toward zero', () => {
  const step1 = stepWheelInertia(0, 180, 0.1);
  assert.ok(step1.groupRotationDeg > 10 && step1.groupRotationDeg < 18);
  assert.ok(step1.angularVelocityDegPerSec > 0 && step1.angularVelocityDegPerSec < 180);

  const settled = stepWheelInertia(20, 0.8, 0.016);
  assert.equal(settled.angularVelocityDegPerSec, 0);
});

test('getTargetRotationForStar and getNearestTopStarIndex round-trip for all 6 stars', () => {
  assert.equal(CONSTELLATION_CATEGORY_IDS.length, 6);
  assert.equal(STAR_ORBIT_RADII.length, 6);

  for (let i = 0; i < CONSTELLATION_CATEGORY_IDS.length; i += 1) {
    const rot = getTargetRotationForStar(18, i);
    assert.equal(getNearestTopStarIndex(rot), i);
  }
});

test('particle easing & opacity endpoints behave smoothly', () => {
  assert.equal(easeCosine01(0), 0);
  assert.ok(Math.abs(easeCosine01(0.5) - 0.5) < 1e-6);
  assert.equal(easeCosine01(1), 1);

  assert.equal(fadeSine01(0), 0);
  assert.ok(Math.abs(fadeSine01(0.5) - 1) < 1e-6);
  assert.ok(fadeSine01(1) < 1e-6);

  assert.equal(easeSmootherStep01(0), 0);
  assert.equal(easeSmootherStep01(0.5), 0.5);
  assert.equal(easeSmootherStep01(1), 1);
  assert.ok(easeSmootherStep01(0.25) < 0.25);
  assert.ok(easeSmootherStep01(0.75) > 0.75);

  const grown = stepLinearProgress(0, true, 0.325, 0.65, 0.85);
  assert.ok(Math.abs(grown - 0.5) < 1e-6);
  assert.equal(stepLinearProgress(0.8, true, 0.5, 0.65, 0.85), 1);
  const shrunk = stepLinearProgress(1, false, 0.425, 0.65, 0.85);
  assert.ok(Math.abs(shrunk - 0.5) < 1e-6);
  assert.equal(stepLinearProgress(0.1, false, 0.5, 0.65, 0.85), 0);

  assert.equal(easeOutCubic01(0), 0);
  assert.equal(easeOutCubic01(1), 1);
  assert.ok(easeOutCubic01(0.25) > 0.55);

  assert.equal(easeInOutQuad01(0), 0);
  assert.equal(easeInOutQuad01(0.5), 0.5);
  assert.equal(easeInOutQuad01(1), 1);
});

test('expApproach converges monotonically toward target', () => {
  const step1 = expApproach(0, 100, 2.4, 0.25);
  const step2 = expApproach(step1, 100, 2.4, 0.25);
  assert.ok(step1 > 0 && step1 < 100);
  assert.ok(step2 > step1 && step2 < 100);
});

test('pointOnTiltedEllipse returns exact semi-major axes when tilt is 0', () => {
  const pt0 = pointOnTiltedEllipse(170, 190, 140, 48, 0, 0);
  assert.ok(Math.abs(pt0.x - 310) < 1e-6);
  assert.ok(Math.abs(pt0.y - 190) < 1e-6);
});

test('6 directional sky sectors cover 36 non-overlapping quiet sky dots outside outer ring', () => {
  assert.equal(SKY_SECTORS.length, 6);
  const allSlots = getAllSkySlots();
  assert.equal(allSlots.length, 36);

  const seenIds = new Set<string>();
  for (const slot of allSlots) {
    assert.ok(!seenIds.has(slot.id), `Duplicate slot ID: ${slot.id}`);
    seenIds.add(slot.id);

    const deskRadius = Math.hypot(slot.desktop.x - EMBLEM_CENTER.x, slot.desktop.y - EMBLEM_CENTER.y);
    assert.ok(
      deskRadius >= 152,
      `Desktop slot ${slot.id} too close to wheel center (${deskRadius.toFixed(1)}px)`,
    );

    const mobRadius = Math.hypot(slot.mobile.x - EMBLEM_CENTER.x, slot.mobile.y - EMBLEM_CENTER.y);
    assert.ok(
      mobRadius >= 150,
      `Mobile slot ${slot.id} too close to wheel center (${mobRadius.toFixed(1)}px)`,
    );

    // Keep bottom-center headline unobstructed on mobile
    assert.ok(slot.mobile.y <= 334, `Mobile slot ${slot.id} extends too far down into title`);
  }

  // Verify pairwise spacing across all 36 slots
  for (let i = 0; i < allSlots.length; i += 1) {
    for (let j = i + 1; j < allSlots.length; j += 1) {
      const a = allSlots[i];
      const b = allSlots[j];
      const deskDist = Math.hypot(a.desktop.x - b.desktop.x, a.desktop.y - b.desktop.y);
      assert.ok(deskDist >= 34, `Desktop slots ${a.id} and ${b.id} too close (${deskDist.toFixed(1)}px)`);
      const mobDist = Math.hypot(a.mobile.x - b.mobile.x, a.mobile.y - b.mobile.y);
      assert.ok(mobDist >= 26, `Mobile slots ${a.id} and ${b.id} too close (${mobDist.toFixed(1)}px)`);
    }
  }
});

test('getNearestSkySectorIndex dynamically routes any star angle to nearest sky sector', () => {
  assert.equal(getNearestSkySectorIndex(28), 0); // NNE (+32)
  assert.equal(getNearestSkySectorIndex(86), 1); // East (+84)
  assert.equal(getNearestSkySectorIndex(135), 2); // SSE (+134)
  assert.equal(getNearestSkySectorIndex(225), 3); // SSW (-134)
  assert.equal(getNearestSkySectorIndex(-82), 4); // West (-84)
  assert.equal(getNearestSkySectorIndex(330), 5); // NNW (-32)
});

test('getCategoryNodeItems and getSkySectorEdges supply valid items and edges for all 6 categories', () => {
  for (const cat of CONSTELLATION_CATEGORY_IDS) {
    const items = getCategoryNodeItems(cat, 'en');
    assert.ok(items.length === 5 || items.length === 6);

    for (let s = 0; s < SKY_SECTORS.length; s += 1) {
      const edges = getSkySectorEdges(s, items.length);
      assert.ok(edges.length >= items.length);
      assert.equal(edges[0].fromSlotIndex, null);
      for (const edge of edges) {
        assert.ok(edge.toSlotIndex < items.length);
        if (edge.fromSlotIndex !== null) {
          assert.ok(edge.fromSlotIndex < items.length);
        }
      }
    }
  }

  const strandItems = getCategoryNodeItems('strand', 'en');
  assert.deepEqual(
    strandItems.map((n) => n.shortLabel),
    ['STEM', 'ABM', 'HUMSS', 'HE', 'ICT', 'SPORTS'],
  );
});

import {
  computeCameraFocusReticle,
  computeInitialConstellationGeometry,
  getOppositeStarIndex,
} from './constellation';

test('computeInitialConstellationGeometry computes non-origin frame-0 star, hexagram, and dual opposite reticle coordinates', () => {
  const geom = computeInitialConstellationGeometry(28, 0);
  assert.equal(geom.stars.length, 6);
  assert.equal(geom.hexagramEdges.length, 6);

  for (let i = 0; i < geom.stars.length; i += 1) {
    const star = geom.stars[i];
    const distFromCenter = Math.hypot(
      star.x - EMBLEM_CENTER.x,
      star.y - EMBLEM_CENTER.y,
    );
    assert.ok(
      Math.abs(distFromCenter - STAR_ORBIT_RADII[i]) < 0.01,
      `Star ${i} orbital radius mismatch: ${distFromCenter}`,
    );
    assert.match(star.transform, /^translate\(-?\d+\.\d{2} -?\d+\.\d{2}\)$/);
  }

  assert.equal(geom.starReticleTransform, geom.stars[0].transform);
  assert.equal(geom.oppositeStarReticleTransform, geom.stars[3].transform);
});

test('getOppositeStarIndex pairs opposite stars 180 degrees apart and maps to distinct sky sectors', () => {
  assert.equal(getOppositeStarIndex(0), 3);
  assert.equal(getOppositeStarIndex(1), 4);
  assert.equal(getOppositeStarIndex(2), 5);
  assert.equal(getOppositeStarIndex(3), 0);
  assert.equal(getOppositeStarIndex(4), 1);
  assert.equal(getOppositeStarIndex(5), 2);

  for (let rot = 0; rot < 360; rot += 5) {
    for (let idx = 0; idx < 6; idx += 1) {
      const oppIdx = getOppositeStarIndex(idx);
      const sectorA = getNearestSkySectorIndex(idx * 60 + rot);
      const sectorB = getNearestSkySectorIndex(oppIdx * 60 + rot);
      assert.notEqual(
        sectorA,
        sectorB,
        `Opposite stars ${idx} & ${oppIdx} collided on sector ${sectorA} at rot=${rot}`,
      );
    }
  }
});

test('computeCameraFocusReticle performs a slow optical camera focus pull and gentle lock settle', () => {
  const start = computeCameraFocusReticle(0, 1.35, 0, false);
  const mid = computeCameraFocusReticle(0.972, 1.35, 1, false); // p=0.72 focal rack
  const end = computeCameraFocusReticle(1.35, 1.35, 1.35, false);
  const reduced = computeCameraFocusReticle(0.2, 1.35, 1, true);

  assert.ok(start.scale > 1.6 && start.opacity < 0.2);
  assert.ok(mid.scale < 1.0 && mid.scale >= 0.93);
  assert.ok(Math.abs(end.scale - 1.02) < 0.01);
  assert.ok(end.opacity > 0.9);
  assert.equal(reduced.scale, 1.02);
  assert.equal(reduced.rotationDeg, 0);
});

