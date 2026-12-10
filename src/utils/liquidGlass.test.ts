import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computePointerLightCoords,
  evaluateOpticalGlassCapability,
  type OpticalEnvironment,
} from './liquidGlass';

function makeEnv(overrides: Partial<OpticalEnvironment> = {}): OpticalEnvironment {
  return {
    userAgent:
      'Mozilla/5.0 (Linux; Android 16; Infinix X6881) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36',
    hasWindowChrome: false,
    supportsBackdropBlur: true,
    supportsSvgBackdropUrl: true,
    prefersReducedMotion: false,
    prefersReducedTransparency: false,
    prefersContrastMore: false,
    hardwareConcurrency: 8,
    deviceMemory: 8,
    saveData: false,
    ...overrides,
  };
}

test('enables prism and refract classes on Android Blink / XOS Chrome even when window.chrome is absent', () => {
  const result = evaluateOpticalGlassCapability(makeEnv({ hasWindowChrome: false }));
  assert.equal(result.isBlinkEngine, true);
  assert.equal(result.tier, 'prism');
  assert.deepEqual(result.classesToApply, [
    'has-svg-backdrop-refract',
    'has-svg-prism-refract',
  ]);
});

test('enables prism on HeadlessChrome when CSS.supports url(#...) passes', () => {
  const result = evaluateOpticalGlassCapability(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/155.0.0.0 Safari/537.36',
      hasWindowChrome: false,
    }),
  );
  assert.equal(result.isBlinkEngine, true);
  assert.equal(result.tier, 'prism');
});

test('downgrades to single-pass refract without RGB prism split on low-RAM or 2-core devices', () => {
  const lowRam = evaluateOpticalGlassCapability(makeEnv({ deviceMemory: 2 }));
  assert.equal(lowRam.tier, 'refract');
  assert.equal(lowRam.isConstrainedHardware, true);
  assert.deepEqual(lowRam.classesToApply, ['has-svg-backdrop-refract']);

  const dualCore = evaluateOpticalGlassCapability(
    makeEnv({ hardwareConcurrency: 2 }),
  );
  assert.equal(dualCore.tier, 'refract');
  assert.equal(dualCore.isConstrainedHardware, true);

  const saveData = evaluateOpticalGlassCapability(makeEnv({ saveData: true }));
  assert.equal(saveData.tier, 'refract');
  assert.deepEqual(saveData.classesToApply, ['has-svg-backdrop-refract']);
});

test('falls back cleanly on iOS WebKit and Firefox where SVG backdrop-filter url(#...) is unreliable', () => {
  const iosSafari = evaluateOpticalGlassCapability(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/134.0.0.0 Mobile/15E148 Safari/604.1',
      hasWindowChrome: false,
    }),
  );
  assert.equal(iosSafari.isBlinkEngine, false);
  assert.equal(iosSafari.tier, 'css-fallback');
  assert.deepEqual(iosSafari.classesToApply, []);

  const firefox = evaluateOpticalGlassCapability(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (X11; Linux x86_64; rv:136.0) Gecko/20100101 Firefox/136.0',
    }),
  );
  assert.equal(firefox.isBlinkEngine, false);
  assert.equal(firefox.tier, 'css-fallback');
});

test('disables SVG refraction when reduced transparency or more contrast is active', () => {
  const highContrast = evaluateOpticalGlassCapability(
    makeEnv({ prefersContrastMore: true }),
  );
  assert.equal(highContrast.tier, 'none');
  assert.deepEqual(highContrast.classesToApply, []);

  const reducedTransparency = evaluateOpticalGlassCapability(
    makeEnv({ prefersReducedTransparency: true }),
  );
  assert.equal(reducedTransparency.tier, 'none');
  assert.deepEqual(reducedTransparency.classesToApply, []);
});

test('clamps pointer specular coordinates cleanly within element bounds', () => {
  const center = computePointerLightCoords(150, 75, {
    left: 100,
    top: 50,
    width: 100,
    height: 50,
  });
  assert.deepEqual(center, { xPct: 50, yPct: 50 });

  const clamped = computePointerLightCoords(999, -20, {
    left: 100,
    top: 50,
    width: 100,
    height: 50,
  });
  assert.deepEqual(clamped, { xPct: 94, yPct: 6 });
});
