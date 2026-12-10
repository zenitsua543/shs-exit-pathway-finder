export type OpticalGlassTier = 'prism' | 'refract' | 'css-fallback' | 'none';

export interface OpticalEnvironment {
  userAgent: string;
  uaDataBrands?: readonly string[];
  hasWindowChrome: boolean;
  supportsBackdropBlur: boolean;
  supportsSvgBackdropUrl: boolean;
  prefersReducedMotion: boolean;
  prefersReducedTransparency: boolean;
  prefersContrastMore: boolean;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  saveData?: boolean;
}

export interface OpticalCapabilityResult {
  tier: OpticalGlassTier;
  isBlinkEngine: boolean;
  isConstrainedHardware: boolean;
  classesToApply: readonly ('has-svg-backdrop-refract' | 'has-svg-prism-refract')[];
}

const NON_BLINK_REGEX = /CriOS|FxiOS|EdgiOS|iPhone|iPad|iPod|Firefox/i;
const BLINK_UA_REGEX = /Chrome\/|Chromium\/|Edg\/|OPR\/|SamsungBrowser\/|HeadlessChrome/i;
const BLINK_BRAND_REGEX = /Chrom|Chrome|Edge|Opera|Samsung|Android WebView/i;

/**
 * Pure detector for Chromium/Blink SVG `backdrop-filter: url(#...)` refraction
 * and adaptive prism chromatic dispersion quality tiers.
 *
 * Fixes the legacy `'chrome' in window` gate which returned false in headless
 * Chromium, Android WebViews, XOS Browser, and hardened Blink shells even when
 * `backdrop-filter: url(#ios26-liquid-refract)` is natively supported.
 */
export function evaluateOpticalGlassCapability(
  env: OpticalEnvironment,
): OpticalCapabilityResult {
  const ua = env.userAgent || '';

  const isExcludedEngine =
    NON_BLINK_REGEX.test(ua) ||
    (/Safari/i.test(ua) &&
      !/Chrome|Chromium|Edg|OPR|SamsungBrowser|Android/i.test(ua));

  const hasBrandBlink = Boolean(
    env.uaDataBrands?.some((brand) => BLINK_BRAND_REGEX.test(brand)),
  );

  const isBlinkEngine =
    !isExcludedEngine &&
    (env.hasWindowChrome || BLINK_UA_REGEX.test(ua) || hasBrandBlink);

  const cores = env.hardwareConcurrency ?? 0;
  const mem = env.deviceMemory ?? 0;
  const isConstrainedHardware =
    Boolean(env.saveData) ||
    (cores > 0 && cores <= 2) ||
    (mem > 0 && mem <= 2);

  if (
    env.prefersReducedTransparency ||
    env.prefersContrastMore ||
    !env.supportsBackdropBlur
  ) {
    return {
      tier: 'none',
      isBlinkEngine,
      isConstrainedHardware,
      classesToApply: [],
    };
  }

  if (!isBlinkEngine || !env.supportsSvgBackdropUrl) {
    return {
      tier: 'css-fallback',
      isBlinkEngine,
      isConstrainedHardware,
      classesToApply: [],
    };
  }

  if (env.prefersReducedMotion || isConstrainedHardware) {
    return {
      tier: 'refract',
      isBlinkEngine,
      isConstrainedHardware,
      classesToApply: ['has-svg-backdrop-refract'],
    };
  }

  return {
    tier: 'prism',
    isBlinkEngine,
    isConstrainedHardware,
    classesToApply: ['has-svg-backdrop-refract', 'has-svg-prism-refract'],
  };
}

/**
 * Reads runtime browser APIs to build `OpticalEnvironment` safely.
 */
export function readBrowserOpticalEnvironment(): OpticalEnvironment {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      userAgent: '',
      hasWindowChrome: false,
      supportsBackdropBlur: false,
      supportsSvgBackdropUrl: false,
      prefersReducedMotion: false,
      prefersReducedTransparency: false,
      prefersContrastMore: false,
    };
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
    userAgentData?: { brands?: Array<{ brand: string }> };
  };

  const cssSupports = (prop: string, value: string): boolean =>
    Boolean(window.CSS?.supports?.(prop, value));

  const supportsBackdropBlur =
    cssSupports('backdrop-filter', 'blur(2px)') ||
    cssSupports('-webkit-backdrop-filter', 'blur(2px)');

  const supportsSvgBackdropUrl =
    cssSupports('backdrop-filter', 'url(#ios26-liquid-refract) blur(2px)') ||
    cssSupports(
      '-webkit-backdrop-filter',
      'url(#ios26-liquid-refract) blur(2px)',
    );

  const matchMedia = (query: string): boolean =>
    typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false;

  return {
    userAgent: nav.userAgent || '',
    uaDataBrands: nav.userAgentData?.brands?.map((item) => item.brand),
    hasWindowChrome: 'chrome' in window,
    supportsBackdropBlur,
    supportsSvgBackdropUrl,
    prefersReducedMotion: matchMedia('(prefers-reduced-motion: reduce)'),
    prefersReducedTransparency: matchMedia(
      '(prefers-reduced-transparency: reduce)',
    ),
    prefersContrastMore: matchMedia('(prefers-contrast: more)'),
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    saveData: Boolean(nav.connection?.saveData),
  };
}

/**
 * Maps a pointer coordinate inside a glass element's bounding box to
 * normalized percentages (clamped 6%..94%) for pointer-reactive specular rims.
 */
export function computePointerLightCoords(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { xPct: number; yPct: number } {
  const safeWidth = rect.width > 0 ? rect.width : 1;
  const safeHeight = rect.height > 0 ? rect.height : 1;
  const rawX = ((clientX - rect.left) / safeWidth) * 100;
  const rawY = ((clientY - rect.top) / safeHeight) * 100;

  return {
    xPct: Math.min(94, Math.max(6, Math.round(rawX * 10) / 10)),
    yPct: Math.min(94, Math.max(6, Math.round(rawY * 10) / 10)),
  };
}
