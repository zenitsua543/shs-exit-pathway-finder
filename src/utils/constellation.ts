export type ConstellationCategoryId =
  | 'academic'
  | 'techpro'
  | 'college'
  | 'tesda'
  | 'careers'
  | 'strand';

export const CONSTELLATION_CATEGORY_IDS: readonly ConstellationCategoryId[] = [
  'academic',
  'techpro',
  'college',
  'tesda',
  'careers',
  'strand',
] as const;

/**
 * Uneven orbital radii (px in 340x380 viewBox) so the 6 main stars read as a
 * hand-drawn star map rather than a rigid geometric hexagon.
 */
export const STAR_ORBIT_RADII: readonly number[] = [
  104, // Academic
  96,  // TechPro
  108, // College
  94,  // TESDA
  106, // Careers
  98,  // Strand
] as const;

export const EMBLEM_CENTER = { x: 170, y: 190 } as const;

/**
 * Signed shortest angular difference (degrees in [-180, 180]) from `fromDeg` to `toDeg`.
 */
export function wrapAngleDelta(fromDeg: number, toDeg: number): number {
  const diff = (((toDeg - fromDeg) % 360) + 540) % 360 - 180;
  return diff;
}

/**
 * Clockwise compass angle in [0, 360) from 12 o'clock zenith given vector (dx, dy) from wheel center.
 */
export function getPointerAngleDeg(dx: number, dy: number): number {
  return (((Math.atan2(dy, dx) * 180) / Math.PI + 90) % 360 + 360) % 360;
}

/**
 * Advances wheel spin rotation under exponential angular inertia damping.
 */
export function stepWheelInertia(
  groupRotationDeg: number,
  angularVelocityDegPerSec: number,
  dtSec: number,
  dampingRate = 3.1,
): { groupRotationDeg: number; angularVelocityDegPerSec: number } {
  if (dtSec <= 0 || Math.abs(angularVelocityDegPerSec) < 0.01) {
    return {
      groupRotationDeg,
      angularVelocityDegPerSec: 0,
    };
  }
  const decay = Math.exp(-dampingRate * dtSec);
  const nextVelocity = angularVelocityDegPerSec * decay;
  const avgVelocity = (angularVelocityDegPerSec + nextVelocity) * 0.5;
  return {
    groupRotationDeg: groupRotationDeg + avgVelocity * dtSec,
    angularVelocityDegPerSec: Math.abs(nextVelocity) < 1.2 ? 0 : nextVelocity,
  };
}

/**
 * Given the constellation group rotation angle (deg), returns the star index
 * (0..5) currently closest to the top zenith (0 deg).
 */
export function getNearestTopStarIndex(groupRotationDeg: number): number {
  let bestIndex = 0;
  let bestAbs = Infinity;
  for (let i = 0; i < CONSTELLATION_CATEGORY_IDS.length; i += 1) {
    const absDelta = Math.abs(wrapAngleDelta(i * 60 + groupRotationDeg, 0));
    if (absDelta < bestAbs) {
      bestAbs = absDelta;
      bestIndex = i;
    }
  }
  return bestIndex;
}

/**
 * Target constellation group rotation angle that brings `starIndex` to top zenith (0 deg)
 * via shortest path from `currentRotationDeg`.
 */
export function getTargetRotationForStar(
  currentRotationDeg: number,
  starIndex: number,
): number {
  const normalizedTarget = -starIndex * 60;
  return currentRotationDeg + wrapAngleDelta(currentRotationDeg, normalizedTarget);
}

/**
 * Frame-rate-independent exponential smoothing toward `target`.
 */
export function expApproach(
  current: number,
  target: number,
  ratePerSec: number,
  dtSec: number,
): number {
  if (dtSec <= 0) return current;
  const factor = 1 - Math.exp(-ratePerSec * dtSec);
  return current + (target - current) * factor;
}

/**
 * Cosine ease-in-out curve for particle travel along [0, 1].
 */
export function easeCosine01(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 0.5 - 0.5 * Math.cos(Math.PI * clamped);
}

/**
 * Quintic smootherstep curve on [0, 1] with zero velocity & acceleration at both
 * endpoints, giving star swell/shrink animations a fluid weighted feel.
 */
export function easeSmootherStep01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * Responsive cubic ease-out on [0, 1] so star blooms begin moving on frame 1
 * and glide cleanly to rest at full brightness.
 */
export function easeOutCubic01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  const inv = 1 - x;
  return 1 - inv * inv * inv;
}

/**
 * Smooth quadratic ease-in-out on [0, 1] for graceful, non-abrupt star shrink release.
 */
export function easeInOutQuad01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

/**
 * Advances normalized linear progress in [0, 1] toward 1 or 0 over finite
 * grow/shrink durations so animations settle cleanly without long creeping tails.
 */
export function stepLinearProgress(
  current: number,
  targetActive: boolean,
  dtSec: number,
  growDurationSec = 0.65,
  shrinkDurationSec = 0.85,
): number {
  if (dtSec <= 0) return Math.max(0, Math.min(1, current));
  if (targetActive) {
    const dur = Math.max(0.01, growDurationSec);
    return Math.min(1, current + dtSec / dur);
  }
  const dur = Math.max(0.01, shrinkDurationSec);
  return Math.max(0, current - dtSec / dur);
}

/**
 * Sine bell fade in/out along [0, 1] (0 at endpoints, 1 at center).
 */
export function fadeSine01(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return Math.sin(Math.PI * clamped);
}

/**
 * Evaluates a point (x, y) on a tilted ellipse centered at (cx, cy).
 */
export function pointOnTiltedEllipse(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tiltDeg: number,
  orbitRad: number,
): { x: number; y: number } {
  const lx = rx * Math.cos(orbitRad);
  const ly = ry * Math.sin(orbitRad);
  const rad = (tiltDeg * Math.PI) / 180;
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);
  return {
    x: cx + lx * cosT - ly * sinT,
    y: cy + lx * sinT + ly * cosT,
  };
}

/**
 * Evaluates a point (x, y) along a quadratic Bezier curve p0 -> p1 -> p2 for t in [0, 1].
 */
export function pointOnQuadBezier(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  t: number,
): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

export type SkyLabelAnchor = 'start' | 'end' | 'middle';

export interface SkyDotPlacement {
  x: number;
  y: number;
  labelAnchor: SkyLabelAnchor;
  labelDx: number;
  labelDy: number;
}

export type SkySectorId = 'nne' | 'east' | 'sse' | 'ssw' | 'west' | 'nnw';

export interface SkySectorSlot {
  id: string;
  sectorIndex: number;
  sectorId: SkySectorId;
  slotIndex: number; // 0..5 within sector
  desktop: SkyDotPlacement;
  mobile: SkyDotPlacement;
  /** Parent slot index in same sector (null => tethered directly to active main star) */
  parentSlotIndex: number | null;
  /** Optional subtle chord line to another slot index in the same sector */
  chordToSlotIndex?: number;
}

export interface SkySectorDefinition {
  sectorIndex: number;
  id: SkySectorId;
  baseAngleDeg: number;
  slots: readonly SkySectorSlot[];
}

export interface SkySectorEdge {
  id: string;
  fromSlotIndex: number | null; // null => starts at active main star
  toSlotIndex: number;
  order: number;
  isChord: boolean;
}

export interface CategoryNodeItem {
  id: string;
  label: string;
  shortLabel: string;
  hrefHash: string;
}

/**
 * Six directional sky constellation clusters arranged across the full circumference
 * (NNE, East, SSE, SSW, West, NNW), leaving the lower center open for hero copy.
 * Any illuminated main star dynamically links to whichever sector is closest to its
 * current wheel angle and swaps those sky dots' names to its category items.
 */
export const SKY_SECTORS: readonly SkySectorDefinition[] = [
  // Sector 0: +32 deg — Upper-Right / NNE Wing
  {
    sectorIndex: 0,
    id: 'nne',
    baseAngleDeg: 32,
    slots: [
      {
        id: 'nne-0',
        sectorIndex: 0,
        sectorId: 'nne',
        slotIndex: 0,
        desktop: { x: 256, y: 52, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 252, y: 46, labelAnchor: 'middle', labelDx: 0, labelDy: -8 },
        parentSlotIndex: null,
      },
      {
        id: 'nne-1',
        sectorIndex: 0,
        sectorId: 'nne',
        slotIndex: 1,
        desktop: { x: 326, y: 22, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 310, y: 20, labelAnchor: 'end', labelDx: -7, labelDy: -6 },
        parentSlotIndex: 0,
      },
      {
        id: 'nne-2',
        sectorIndex: 0,
        sectorId: 'nne',
        slotIndex: 2,
        desktop: { x: 404, y: 50, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 356, y: 56, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 1,
        chordToSlotIndex: 3,
      },
      {
        id: 'nne-3',
        sectorIndex: 0,
        sectorId: 'nne',
        slotIndex: 3,
        desktop: { x: 324, y: 92, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 314, y: 94, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'nne-4',
        sectorIndex: 0,
        sectorId: 'nne',
        slotIndex: 4,
        desktop: { x: 416, y: 112, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 364, y: 118, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 3,
      },
      {
        id: 'nne-5',
        sectorIndex: 0,
        sectorId: 'nne',
        slotIndex: 5,
        desktop: { x: 472, y: 74, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 382, y: 84, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 2,
      },
    ],
  },

  // Sector 1: +84 deg — Far-Right / East Wing
  {
    sectorIndex: 1,
    id: 'east',
    baseAngleDeg: 84,
    slots: [
      {
        id: 'east-0',
        sectorIndex: 1,
        sectorId: 'east',
        slotIndex: 0,
        desktop: { x: 330, y: 172, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 328, y: 172, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: null,
      },
      {
        id: 'east-1',
        sectorIndex: 1,
        sectorId: 'east',
        slotIndex: 1,
        desktop: { x: 406, y: 156, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 364, y: 156, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'east-2',
        sectorIndex: 1,
        sectorId: 'east',
        slotIndex: 2,
        desktop: { x: 484, y: 178, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 392, y: 190, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 1,
        chordToSlotIndex: 4,
      },
      {
        id: 'east-3',
        sectorIndex: 1,
        sectorId: 'east',
        slotIndex: 3,
        desktop: { x: 358, y: 218, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 336, y: 214, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'east-4',
        sectorIndex: 1,
        sectorId: 'east',
        slotIndex: 4,
        desktop: { x: 448, y: 228, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 374, y: 234, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 3,
      },
      {
        id: 'east-5',
        sectorIndex: 1,
        sectorId: 'east',
        slotIndex: 5,
        desktop: { x: 518, y: 214, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 402, y: 256, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 4,
      },
    ],
  },

  // Sector 2: +134 deg — Southeast / Lower-Right Wing
  {
    sectorIndex: 2,
    id: 'sse',
    baseAngleDeg: 134,
    slots: [
      {
        id: 'sse-0',
        sectorIndex: 2,
        sectorId: 'sse',
        slotIndex: 0,
        desktop: { x: 294, y: 282, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 292, y: 278, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: null,
      },
      {
        id: 'sse-1',
        sectorIndex: 2,
        sectorId: 'sse',
        slotIndex: 1,
        desktop: { x: 368, y: 272, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 344, y: 268, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'sse-2',
        sectorIndex: 2,
        sectorId: 'sse',
        slotIndex: 2,
        desktop: { x: 448, y: 298, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 376, y: 300, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 1,
        chordToSlotIndex: 3,
      },
      {
        id: 'sse-3',
        sectorIndex: 2,
        sectorId: 'sse',
        slotIndex: 3,
        desktop: { x: 326, y: 328, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 306, y: 318, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'sse-4',
        sectorIndex: 2,
        sectorId: 'sse',
        slotIndex: 4,
        desktop: { x: 414, y: 338, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 356, y: 332, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 3,
      },
      {
        id: 'sse-5',
        sectorIndex: 2,
        sectorId: 'sse',
        slotIndex: 5,
        desktop: { x: 274, y: 342, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: 260, y: 332, labelAnchor: 'end', labelDx: -8, labelDy: 3 },
        parentSlotIndex: 3,
      },
    ],
  },

  // Sector 3: -134 deg (226 deg) — Southwest / Lower-Left Wing
  {
    sectorIndex: 3,
    id: 'ssw',
    baseAngleDeg: -134,
    slots: [
      {
        id: 'ssw-0',
        sectorIndex: 3,
        sectorId: 'ssw',
        slotIndex: 0,
        desktop: { x: 48, y: 286, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: 50, y: 280, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: null,
      },
      {
        id: 'ssw-1',
        sectorIndex: 3,
        sectorId: 'ssw',
        slotIndex: 1,
        desktop: { x: -28, y: 274, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -4, y: 268, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'ssw-2',
        sectorIndex: 3,
        sectorId: 'ssw',
        slotIndex: 2,
        desktop: { x: -112, y: 304, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -36, y: 302, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 1,
        chordToSlotIndex: 4,
      },
      {
        id: 'ssw-3',
        sectorIndex: 3,
        sectorId: 'ssw',
        slotIndex: 3,
        desktop: { x: 16, y: 330, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: 32, y: 318, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'ssw-4',
        sectorIndex: 3,
        sectorId: 'ssw',
        slotIndex: 4,
        desktop: { x: -72, y: 340, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -18, y: 332, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 3,
      },
      {
        id: 'ssw-5',
        sectorIndex: 3,
        sectorId: 'ssw',
        slotIndex: 5,
        desktop: { x: 70, y: 342, labelAnchor: 'start', labelDx: 9, labelDy: 3 },
        mobile: { x: 78, y: 332, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 3,
      },
    ],
  },

  // Sector 4: -84 deg (276 deg) — Far-Left / West Wing
  {
    sectorIndex: 4,
    id: 'west',
    baseAngleDeg: -84,
    slots: [
      {
        id: 'west-0',
        sectorIndex: 4,
        sectorId: 'west',
        slotIndex: 0,
        desktop: { x: 12, y: 174, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: 14, y: 174, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: null,
      },
      {
        id: 'west-1',
        sectorIndex: 4,
        sectorId: 'west',
        slotIndex: 1,
        desktop: { x: -64, y: 154, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -22, y: 156, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'west-2',
        sectorIndex: 4,
        sectorId: 'west',
        slotIndex: 2,
        desktop: { x: -144, y: 178, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -50, y: 190, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 1,
        chordToSlotIndex: 3,
      },
      {
        id: 'west-3',
        sectorIndex: 4,
        sectorId: 'west',
        slotIndex: 3,
        desktop: { x: -16, y: 220, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: 4, y: 218, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'west-4',
        sectorIndex: 4,
        sectorId: 'west',
        slotIndex: 4,
        desktop: { x: -104, y: 232, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -34, y: 238, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 3,
      },
      {
        id: 'west-5',
        sectorIndex: 4,
        sectorId: 'west',
        slotIndex: 5,
        desktop: { x: -178, y: 214, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -58, y: 258, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 4,
      },
    ],
  },

  // Sector 5: -32 deg (328 deg) — Upper-Left / NNW Crown
  {
    sectorIndex: 5,
    id: 'nnw',
    baseAngleDeg: -32,
    slots: [
      {
        id: 'nnw-0',
        sectorIndex: 5,
        sectorId: 'nnw',
        slotIndex: 0,
        desktop: { x: 84, y: 54, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: 88, y: 48, labelAnchor: 'middle', labelDx: 0, labelDy: -8 },
        parentSlotIndex: null,
      },
      {
        id: 'nnw-1',
        sectorIndex: 5,
        sectorId: 'nnw',
        slotIndex: 1,
        desktop: { x: 14, y: 22, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: 30, y: 20, labelAnchor: 'start', labelDx: 7, labelDy: -6 },
        parentSlotIndex: 0,
      },
      {
        id: 'nnw-2',
        sectorIndex: 5,
        sectorId: 'nnw',
        slotIndex: 2,
        desktop: { x: -68, y: 52, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -16, y: 56, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 1,
        chordToSlotIndex: 3,
      },
      {
        id: 'nnw-3',
        sectorIndex: 5,
        sectorId: 'nnw',
        slotIndex: 3,
        desktop: { x: 16, y: 94, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: 26, y: 96, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 0,
      },
      {
        id: 'nnw-4',
        sectorIndex: 5,
        sectorId: 'nnw',
        slotIndex: 4,
        desktop: { x: -76, y: 114, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -24, y: 120, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 3,
      },
      {
        id: 'nnw-5',
        sectorIndex: 5,
        sectorId: 'nnw',
        slotIndex: 5,
        desktop: { x: -136, y: 74, labelAnchor: 'end', labelDx: -9, labelDy: 3 },
        mobile: { x: -44, y: 84, labelAnchor: 'start', labelDx: 8, labelDy: 3 },
        parentSlotIndex: 2,
      },
    ],
  },
] as const;

export function getAllSkySlots(): readonly SkySectorSlot[] {
  return SKY_SECTORS.flatMap((sector) => sector.slots);
}

/**
 * Given any main star's current world angle (deg from top 0), picks the nearest
 * sky constellation sector index (0..5).
 */
export function getNearestSkySectorIndex(starAngleDeg: number): number {
  let bestIdx = 0;
  let bestAbs = Infinity;
  for (let i = 0; i < SKY_SECTORS.length; i += 1) {
    const absDelta = Math.abs(wrapAngleDelta(starAngleDeg, SKY_SECTORS[i].baseAngleDeg));
    if (absDelta < bestAbs) {
      bestAbs = absDelta;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Returns the dynamic labels & navigation routes for the selected star category,
 * which populate whichever sky sector sits nearest that illuminated star.
 */
export function getCategoryNodeItems(
  categoryId: ConstellationCategoryId,
  lang: 'en' | 'fil' = 'en',
): readonly CategoryNodeItem[] {
  const fil = lang === 'fil';

  switch (categoryId) {
    case 'academic':
      return [
        { id: 'acad-stem', label: 'STEM Cluster', shortLabel: 'STEM', hrefHash: '#/tracks/stem' },
        { id: 'acad-biz', label: fil ? 'Negosyo' : 'Business & Entrep.', shortLabel: 'Business', hrefHash: '#/tracks/business-entrepreneurship' },
        { id: 'acad-arts', label: fil ? 'Sining at Humanidades' : 'Arts & Humanities', shortLabel: 'Arts', hrefHash: '#/tracks/arts-social-sciences-humanities' },
        { id: 'acad-sports', label: fil ? 'Palakasan' : 'Sports & Wellness', shortLabel: 'Wellness', hrefHash: '#/tracks/sports-health-wellness' },
        { id: 'acad-field', label: 'Field Experience', shortLabel: 'Field Exp.', hrefHash: '#/tracks/field-experience' },
      ];
    case 'techpro':
      return [
        { id: 'tp-ict', label: 'ICT & Programming', shortLabel: 'ICT/Dev', hrefHash: '#/tracks/ict-support-computer-programming-technologies' },
        { id: 'tp-hosp', label: fil ? 'Ospitalidad' : 'Hospitality & Tourism', shortLabel: 'Hospitality', hrefHash: '#/tracks/hospitality-tourism' },
        { id: 'tp-ind', label: fil ? 'Industriya' : 'Industrial Tech', shortLabel: 'Industrial', hrefHash: '#/tracks/industrial-technologies' },
        { id: 'tp-const', label: fil ? 'Konstruksyon' : 'Construction Tech', shortLabel: 'Building', hrefHash: '#/tracks/construction-building-technologies' },
        { id: 'tp-arts', label: fil ? 'Malikhaing Sining' : 'Creative Arts', shortLabel: 'Design', hrefHash: '#/tracks/creative-arts-design-technologies' },
        { id: 'tp-agri', label: 'Agri & Food', shortLabel: 'Agri', hrefHash: '#/tracks/agri-fishery-business-food-innovation' },
      ];
    case 'college':
      return [
        { id: 'col-bpsu', label: 'BPSU (Bataan)', shortLabel: 'BPSU', hrefHash: '#/universities?institution=bpsu&tab=school-detail' },
        { id: 'col-psu', label: 'Pampanga SU', shortLabel: 'PSU', hrefHash: '#/universities?institution=psu&tab=school-detail' },
        { id: 'col-bhc', label: 'Bataan Heroes', shortLabel: 'Heroes', hrefHash: '#/universities?institution=bhc&tab=school-detail' },
        { id: 'col-hau', label: 'Holy Angel Univ.', shortLabel: 'HAU', hrefHash: '#/universities?institution=hau&tab=school-detail' },
        { id: 'col-up', label: 'UP Clark', shortLabel: 'UPDEPP', hrefHash: '#/universities?institution=updepp&tab=school-detail' },
      ];
    case 'tesda':
      return [
        { id: 'tesda-nc2', label: 'NC II Skilled', shortLabel: 'NC II', hrefHash: '#/tesda' },
        { id: 'tesda-nc3', label: 'NC III Advanced', shortLabel: 'NC III', hrefHash: '#/tesda' },
        { id: 'tesda-pqf', label: 'PQF 5 Diploma', shortLabel: 'PQF 5', hrefHash: '#/tesda' },
        { id: 'tesda-rtc', label: 'RTC Mariveles', shortLabel: 'Mariveles', hrefHash: '#/tesda' },
        { id: 'tesda-etesda', label: 'eTESDA Online', shortLabel: 'eTESDA', hrefHash: '#/tesda' },
      ];
    case 'careers':
      return [
        { id: 'car-emp', label: fil ? 'Trabaho (Exit 3)' : 'Employment Hubs', shortLabel: 'Jobs', hrefHash: '#/work-business?exit=employment' },
        { id: 'car-biz', label: fil ? 'Negosyo (Exit 4)' : 'Business & DTI', shortLabel: 'Business', hrefHash: '#/work-business?exit=entrepreneurship' },
        { id: 'car-fab', label: 'FAB / Clark Zones', shortLabel: 'FAB/Clark', hrefHash: '#/work-business?exit=employment' },
        { id: 'car-dict', label: 'Digital Jobs PH', shortLabel: 'Digital', hrefHash: '#/work-business?exit=employment' },
        { id: 'car-grants', label: fil ? 'Puhunan at Grant' : 'Youth Grants', shortLabel: 'Grants', hrefHash: '#/work-business?exit=entrepreneurship' },
      ];
    case 'strand':
      return [
        { id: 'strand-stem', label: 'STEM', shortLabel: 'STEM', hrefHash: '#/strands/stem' },
        { id: 'strand-abm', label: 'ABM', shortLabel: 'ABM', hrefHash: '#/strands/abm' },
        { id: 'strand-humss', label: 'HUMSS', shortLabel: 'HUMSS', hrefHash: '#/strands/humss' },
        { id: 'strand-he', label: 'TVL · HE', shortLabel: 'HE', hrefHash: '#/strands/he' },
        { id: 'strand-ict', label: 'TVL · ICT', shortLabel: 'ICT', hrefHash: '#/strands/ict' },
        { id: 'strand-sports', label: 'SPORTS', shortLabel: 'SPORTS', hrefHash: '#/strands/sports' },
      ];
  }
}

/**
 * Builds edges for `sectorIndex`, including only the first `itemCount` slots
 * needed by the currently illuminated star category.
 */
export function getSkySectorEdges(
  sectorIndex: number,
  itemCount: number,
): SkySectorEdge[] {
  const sector = SKY_SECTORS[sectorIndex];
  if (!sector) return [];
  const activeSlots = sector.slots.slice(0, Math.min(sector.slots.length, itemCount));
  const edges: SkySectorEdge[] = [];

  for (const slot of activeSlots) {
    edges.push({
      id: `edge-${sector.id}-${slot.slotIndex}`,
      fromSlotIndex: slot.parentSlotIndex,
      toSlotIndex: slot.slotIndex,
      order: slot.slotIndex,
      isChord: false,
    });
    if (
      slot.chordToSlotIndex !== undefined &&
      slot.chordToSlotIndex < activeSlots.length
    ) {
      edges.push({
        id: `chord-${sector.id}-${slot.slotIndex}-${slot.chordToSlotIndex}`,
        fromSlotIndex: slot.slotIndex,
        toSlotIndex: slot.chordToSlotIndex,
        order: slot.slotIndex,
        isChord: true,
      });
    }
  }
  return edges;
}

export interface InitialConstellationGeometry {
  stars: Array<{ x: number; y: number; transform: string }>;
  hexagramEdges: Array<{ x1: string; y1: string; x2: string; y2: string }>;
  starReticleTransform: string;
  oppositeStarReticleTransform: string;
}

const DEFAULT_HEXAGRAM_PAIRS: readonly [number, number][] = [
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 0],
  [5, 1],
];

/**
 * Returns the diametrically opposite star index on the 6-star wheel (180 deg apart).
 */
export function getOppositeStarIndex(starIndex: number, count = 6): number {
  const safeCount = Math.max(2, count);
  const safeIdx = ((starIndex % safeCount) + safeCount) % safeCount;
  return (safeIdx + Math.floor(safeCount / 2)) % safeCount;
}

export interface CameraFocusReticleState {
  scale: number;
  opacity: number;
  rotationDeg: number;
}

/**
 * Computes the optical camera-focus reticle transform values over `durationSec`:
 * starts wide & soft, smoothly contracts slightly past focal lock (~0.94),
 * then settles gently onto crisp lock (1.02).
 */
export function computeCameraFocusReticle(
  ageSec: number,
  durationSec = 1.35,
  continuousTimeSec = 0,
  reduceMotion = false,
): CameraFocusReticleState {
  if (reduceMotion) {
    return {
      scale: 1.02,
      opacity: 0.92,
      rotationDeg: 0,
    };
  }
  const dur = Math.max(0.1, durationSec);
  const p = Math.max(0, Math.min(1, ageSec / dur));

  let scale: number;
  if (p < 0.72) {
    const k = easeCosine01(p / 0.72);
    scale = 1.66 - k * 0.72;
  } else {
    const k = easeCosine01((p - 0.72) / 0.28);
    scale = 0.94 + k * 0.08;
  }

  const acquireEase = easeCosine01(Math.min(1, p / 0.8));
  const opacity = 0.14 + acquireEase * 0.78;
  const lockTwist = (1 - easeCosine01(Math.min(1, p / 0.72))) * 24;
  const rotationDeg = lockTwist + continuousTimeSec * 6.5;

  return {
    scale,
    opacity,
    rotationDeg,
  };
}

/**
 * Pure frame-0 geometry so SSR HTML renders the 6 stars, spokes, hexagram, and
 * both opposite active star reticles at their orbital coordinates immediately.
 */
export function computeInitialConstellationGeometry(
  rotationDeg = 28,
  activeIndex = 0,
): InitialConstellationGeometry {
  const stars = STAR_ORBIT_RADII.map((radius, idx) => {
    const angleDeg = idx * 60 + rotationDeg;
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const x = EMBLEM_CENTER.x + radius * Math.cos(rad);
    const y = EMBLEM_CENTER.y + radius * Math.sin(rad);
    return {
      x,
      y,
      transform: `translate(${x.toFixed(2)} ${y.toFixed(2)})`,
    };
  });

  const hexagramEdges = DEFAULT_HEXAGRAM_PAIRS.map(([a, b]) => {
    const pA = stars[a];
    const pB = stars[b];
    return {
      x1: pA.x.toFixed(2),
      y1: pA.y.toFixed(2),
      x2: pB.x.toFixed(2),
      y2: pB.y.toFixed(2),
    };
  });

  const safeIdx = ((activeIndex % stars.length) + stars.length) % stars.length;
  const oppIdx = getOppositeStarIndex(safeIdx, stars.length);
  const activeStar = stars[safeIdx];
  const oppositeStar = stars[oppIdx];

  return {
    stars,
    hexagramEdges,
    starReticleTransform: `translate(${activeStar.x.toFixed(2)} ${activeStar.y.toFixed(2)})`,
    oppositeStarReticleTransform: `translate(${oppositeStar.x.toFixed(2)} ${oppositeStar.y.toFixed(2)})`,
  };
}

