import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CONSTELLATION_CATEGORY_IDS,
  EMBLEM_CENTER,
  SKY_SECTORS,
  STAR_ORBIT_RADII,
  computeCameraFocusReticle,
  computeInitialConstellationGeometry,
  easeCosine01,
  easeInOutQuad01,
  easeOutCubic01,
  expApproach,
  fadeSine01,
  getAllSkySlots,
  getCategoryNodeItems,
  getNearestSkySectorIndex,
  getOppositeStarIndex,
  getSkySectorEdges,
  pointOnQuadBezier,
  pointOnTiltedEllipse,
  stepLinearProgress,
  type CategoryNodeItem,
  type ConstellationCategoryId,
} from '../utils/constellation';

const CX = EMBLEM_CENTER.x; // 170
const CY = EMBLEM_CENTER.y; // 190
const EDGE_SLOTS_PER_STAR = 9;
const MAX_EDGE_POOL = EDGE_SLOTS_PER_STAR * 2; // 18 pooled lines (9 per opposite star)
const INITIAL_WHEEL_ROTATION_DEG = 28;
const AUTO_STEP_INTERVAL_MS = 2550;
const WHEEL_DRIFT_DEG_PER_SEC = 2.4;
const STAR_GROW_DURATION_SEC = 1.0;
const STAR_SHRINK_DURATION_SEC = 1.15;
const STAR_RETICLE_FOCUS_DURATION_SEC = 1.35;

const INITIAL_CONSTELLATION_GEOMETRY = computeInitialConstellationGeometry(
  INITIAL_WHEEL_ROTATION_DEG,
  0,
);

const HEXAGRAM_EDGES: readonly [number, number][] = [
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 0],
  [5, 1],
];

/** Subtle orbiting destiny sparks swirling lightly around Grade 12 Sun */
const FATE_PARTICLES = [
  { radius: 52, speed: 0.42, phase: 0.4, size: 1.6, color: '#FFFBEB' },
  { radius: 84, speed: -0.3, phase: 2.1, size: 1.7, color: '#F4B400' },
  { radius: 114, speed: 0.24, phase: 4.3, size: 1.8, color: '#FFFDF9' },
  { radius: 142, speed: -0.19, phase: 5.5, size: 1.5, color: '#FFE27A' },
];

const ATOM_ELLIPSES = [
  { initialTilt: -24, speedDeg: 4.8, rx: 146, ry: 42 },
  { initialTilt: 32, speedDeg: -3.5, rx: 138, ry: 52 },
] as const;

const RIBBON_PATHS = [
  {
    p0: { x: -18, y: 306 },
    p1: { x: 162, y: 214 },
    p2: { x: 358, y: 92 },
  },
  {
    p0: { x: -12, y: 98 },
    p1: { x: 170, y: 26 },
    p2: { x: 352, y: 110 },
  },
] as const;

const PH_CARDINAL_DEGS = [0, 90, 180, 270] as const;
const PH_INTERCARDINAL_DEGS = [45, 135, 225, 315] as const;

/**
 * Builds an 8-point celestial starburst silhouette with elongated cardinal needles,
 * shorter intercardinal spikes, and sweeping concave valleys.
 */
function buildCelestialStarburstPath(
  cx: number,
  cy: number,
  cardinalR: number,
  intercardinalR: number,
  waistR: number,
): string {
  const toXY = (degFromTop: number, r: number) => {
    const rad = ((degFromTop - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const;
  };

  const parts: string[] = [];
  for (let i = 0; i < 8; i += 1) {
    const isCardinal = i % 2 === 0;
    const nextIsCardinal = !isCardinal;
    const degA = i * 45;
    const degW = degA + 22.5;
    const degB = (i + 1) * 45;

    const tipA = toXY(degA, isCardinal ? cardinalR : intercardinalR);
    const ctrlA = toXY(
      degA + (isCardinal ? 9 : 13),
      waistR * (isCardinal ? 1.48 : 1.25),
    );
    const waist = toXY(degW, waistR);
    const ctrlB = toXY(
      degB - (nextIsCardinal ? 9 : 13),
      waistR * (nextIsCardinal ? 1.48 : 1.25),
    );
    const tipB = toXY(degB, nextIsCardinal ? cardinalR : intercardinalR);

    if (i === 0) {
      parts.push(`M ${tipA[0].toFixed(2)} ${tipA[1].toFixed(2)}`);
    }
    parts.push(
      `Q ${ctrlA[0].toFixed(2)} ${ctrlA[1].toFixed(2)} ${waist[0].toFixed(2)} ${waist[1].toFixed(2)}`,
    );
    parts.push(
      `Q ${ctrlB[0].toFixed(2)} ${ctrlB[1].toFixed(2)} ${tipB[0].toFixed(2)} ${tipB[1].toFixed(2)}`,
    );
  }
  parts.push('Z');
  return parts.join(' ');
}

const CENTERPIECE_OUTER_STAR = buildCelestialStarburstPath(CX, CY, 52, 30, 14.8);
const CENTERPIECE_INNER_STAR = buildCelestialStarburstPath(CX, CY, 44.5, 24.5, 11.4);

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const startRad = ((startDeg - 90) * Math.PI) / 180;
  const endRad = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = endDeg - startDeg <= 180 ? 0 : 1;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function regularHexagonPoints(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const rad = ((i * 60 - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(rad)).toFixed(2)},${(cy + r * Math.sin(rad)).toFixed(2)}`;
  }).join(' ');
}

/**
 * Combined SVG <path> strings for all 72 bezel ticks (12 major, 60 minor)
 * cutting 72 separate <line> DOM nodes down to 2 crisp <path> nodes.
 */
function buildBezelTicksPaths(cx: number, cy: number): { majorPath: string; minorPath: string } {
  const majorSegments: string[] = [];
  const minorSegments: string[] = [];
  for (let tick = 0; tick < 72; tick += 1) {
    const major = tick % 6 === 0;
    const rad = ((tick * 5 - 90) * Math.PI) / 180;
    const rIn = major ? 125.5 : 129;
    const rOut = 132;
    const x1 = (cx + rIn * Math.cos(rad)).toFixed(2);
    const y1 = (cy + rIn * Math.sin(rad)).toFixed(2);
    const x2 = (cx + rOut * Math.cos(rad)).toFixed(2);
    const y2 = (cy + rOut * Math.sin(rad)).toFixed(2);
    const seg = `M ${x1} ${y1} L ${x2} ${y2}`;
    if (major) majorSegments.push(seg);
    else minorSegments.push(seg);
  }
  return { majorPath: majorSegments.join(' '), minorPath: minorSegments.join(' ') };
}

const BEZEL_TICKS = buildBezelTicksPaths(CX, CY);

const STATION_LABELS: ReadonlyArray<{ id: ConstellationCategoryId; shortLabel: string }> = [
  { id: 'academic', shortLabel: 'Academic' },
  { id: 'techpro', shortLabel: 'TechPro' },
  { id: 'college', shortLabel: 'College' },
  { id: 'tesda', shortLabel: 'TESDA' },
  { id: 'careers', shortLabel: 'Careers' },
  { id: 'strand', shortLabel: 'Strand' },
];

const RING_SPEEDS = [2.2, -13, -3.2, 5.4, -7.2, 11.5] as const;

export function HeroInfographic({
  children,
}: {
  children?: ReactNode;
  courseProfileCount?: number;
  tesdaQualificationCount?: number;
  careerPathCount?: number;
  onNavigateHash?: (hrefHash: string) => void;
}) {
  const { t, lang } = useLanguage();
  const copy = t.home.infographic;
  const reduceMotion = Boolean(useReducedMotion());

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(min-width: 768px)').matches;
    }
    return true;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const handleChange = () => {
      setIsDesktop(mq.matches);
      dotActivationRef.current.fill(-1);
      animStateRef.current.lastBoundKey = '';
    };
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const isDesktopRef = useRef(isDesktop);
  isDesktopRef.current = isDesktop;

  const skySlots = useMemo(() => getAllSkySlots(), []);
  const categoryItemsMap = useMemo(() => {
    const map: Record<ConstellationCategoryId, readonly CategoryNodeItem[]> = {
      academic: getCategoryNodeItems('academic', lang),
      techpro: getCategoryNodeItems('techpro', lang),
      college: getCategoryNodeItems('college', lang),
      tesda: getCategoryNodeItems('tesda', lang),
      careers: getCategoryNodeItems('careers', lang),
      strand: getCategoryNodeItems('strand', lang),
    };
    return map;
  }, [lang]);

  const skySlotsRef = useRef(skySlots);
  skySlotsRef.current = skySlots;
  const categoryItemsMapRef = useRef(categoryItemsMap);
  categoryItemsMapRef.current = categoryItemsMap;

  const rootRef = useRef<HTMLDivElement>(null);
  const zoltraakRingRef = useRef<HTMLDivElement>(null);

  // Refs for continuously spinning SVG layers (no 60Hz React setState)
  const ringRefs = useRef<(SVGGElement | null)[]>([]);
  const ellipseGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const hubHexRef = useRef<SVGGElement>(null);
  const hubDashRef = useRef<SVGGElement>(null);
  const hubMinorStarRef = useRef<SVGGElement>(null);

  // Atom dots, ribbon particles & fate sparks
  const atomDotARefs = useRef<(SVGCircleElement | null)[]>([]);
  const atomDotBRefs = useRef<(SVGCircleElement | null)[]>([]);
  const ribbonParticleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const fateParticleRefs = useRef<(SVGGElement | null)[]>([]);

  // Six main constellation stars & lines
  const spokeRefs = useRef<(SVGLineElement | null)[]>([]);
  const hexLineRefs = useRef<(SVGLineElement | null)[]>([]);
  const starGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const starGlowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const starInnerGlowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const starFlareRefs = useRef<(SVGGElement | null)[]>([]);
  const starCrestRefs = useRef<(SVGGElement | null)[]>([]);
  const starLabelRefs = useRef<(SVGTextElement | null)[]>([]);

  // Active opposite star lock-in reticles (2 opposite stars focused simultaneously)
  const starReticleRefs = useRef<(SVGGElement | null)[]>([]);

  // Pooled omnidirectional constellation lines & 36 shared sky dot slots
  const edgePoolRefs = useRef<(SVGLineElement | null)[]>([]);
  const skyDotAuraRefs = useRef<(SVGCircleElement | null)[]>([]);
  const skyDotCoreRefs = useRef<(SVGCircleElement | null)[]>([]);
  const skyDotLabelRefs = useRef<(SVGTextElement | null)[]>([]);

  // Cached per-dot visual activation factor & dirty-check flags
  const dotActivationRef = useRef<Float32Array>(new Float32Array(40));
  const starLabelActiveRef = useRef<boolean[]>([true, false, false, true, false, false]);
  const starLabelYRef = useRef<number[]>([-22, -15.5, -15.5, -22, -15.5, -15.5]);
  const starPositionsRef = useRef<{ x: number; y: number }[]>(
    Array.from({ length: 6 }, () => ({ x: 0, y: 0 })),
  );

  const animStateRef = useRef({
    elapsed: 0,
    groupRotation: INITIAL_WHEEL_ROTATION_DEG,
    starProgress: [1, 0, 0, 1, 0, 0] as number[],
    starHighlights: [1, 0, 0, 1, 0, 0] as number[],
    lastAutoStepAt: 0,
    burstAge: 99,
    branchProgress: 1,
    activeCategoryId: CONSTELLATION_CATEGORY_IDS[0] as ConstellationCategoryId,
    oppositeCategoryId: CONSTELLATION_CATEGORY_IDS[3] as ConstellationCategoryId,
    activeSectorIdx: 0,
    oppositeSectorIdx: 3,
    lastBoundKey: '',
  });

  // Main single requestAnimationFrame loop — pauses cleanly when scrolled out of viewport or backgrounded without restarting
  useEffect(() => {
    const state = animStateRef.current;
    let rafId = 0;
    let lastTs = performance.now();
    let inViewport = true;
    let pausedAt = 0;

    const shouldRunLoop = () =>
      document.visibilityState !== 'hidden' && inViewport;

    if (state.lastAutoStepAt === 0) {
      state.lastAutoStepAt = lastTs;
    }

    const tick = (now: number) => {
      if (!shouldRunLoop()) {
        rafId = 0;
        return;
      }

      const rawDt = (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(0.25, Math.max(0.001, rawDt));

      if (!reduceMotion) {
        state.elapsed += dt;
      }
      const tSec = state.elapsed;

      // Automatic opposite-pair star cycle
      if (!reduceMotion && now - state.lastAutoStepAt >= AUTO_STEP_INTERVAL_MS) {
        const nextIdx = (activeIndexRef.current + 1) % CONSTELLATION_CATEGORY_IDS.length;
        const oppIdx = getOppositeStarIndex(nextIdx, CONSTELLATION_CATEGORY_IDS.length);
        state.lastAutoStepAt = now;
        state.burstAge = 0;
        state.branchProgress = 0;
        state.activeCategoryId = CONSTELLATION_CATEGORY_IDS[nextIdx];
        state.oppositeCategoryId = CONSTELLATION_CATEGORY_IDS[oppIdx];
        state.lastBoundKey = '';
        setActiveIndex(nextIdx);
      }

      if (!reduceMotion) {
        state.groupRotation += WHEEL_DRIFT_DEG_PER_SEC * dt;
      }

      // Rotate the 6 main ring layers
      for (let i = 0; i < RING_SPEEDS.length; i += 1) {
        const ringEl = ringRefs.current[i];
        if (ringEl) {
          ringEl.setAttribute(
            'transform',
            `rotate(${(RING_SPEEDS[i] * tSec).toFixed(2)} ${CX} ${CY})`,
          );
        }
      }

      if (hubHexRef.current) {
        hubHexRef.current.setAttribute(
          'transform',
          `rotate(${(-15 * tSec).toFixed(2)} ${CX} ${CY})`,
        );
      }
      if (hubDashRef.current) {
        hubDashRef.current.setAttribute(
          'transform',
          `rotate(${(20 * tSec).toFixed(2)} ${CX} ${CY})`,
        );
      }
      if (hubMinorStarRef.current) {
        hubMinorStarRef.current.setAttribute(
          'transform',
          `rotate(${(4 * tSec).toFixed(2)} ${CX} ${CY})`,
        );
      }

      // Rotate 2 asymmetric celestial ecliptic orbits + orbital points
      for (let i = 0; i < ATOM_ELLIPSES.length; i += 1) {
        const atom = ATOM_ELLIPSES[i];
        const tiltNow = atom.initialTilt + atom.speedDeg * tSec;
        const eg = ellipseGroupRefs.current[i];
        if (eg) {
          eg.setAttribute('transform', `rotate(${tiltNow.toFixed(2)} ${CX} ${CY})`);
        }
        const angleA = tSec * (0.95 + i * 0.14) + i * 2.1;
        const angleB = -tSec * (0.68 + i * 0.11) + i * 1.4 + Math.PI;
        const ptA = pointOnTiltedEllipse(CX, CY, atom.rx, atom.ry, tiltNow, angleA);
        const ptB = pointOnTiltedEllipse(CX, CY, atom.rx, atom.ry, tiltNow, angleB);
        const dotA = atomDotARefs.current[i];
        const dotB = atomDotBRefs.current[i];
        if (dotA) {
          dotA.setAttribute('cx', ptA.x.toFixed(2));
          dotA.setAttribute('cy', ptA.y.toFixed(2));
        }
        if (dotB) {
          dotB.setAttribute('cx', ptB.x.toFixed(2));
          dotB.setAttribute('cy', ptB.y.toFixed(2));
        }
      }

      // Orbit glint particle along each baked diagonal ribbon
      for (let rIdx = 0; rIdx < RIBBON_PATHS.length; rIdx += 1) {
        const rib = RIBBON_PATHS[rIdx];
        const refEl = ribbonParticleRefs.current[rIdx];
        if (!refEl) continue;
        if (reduceMotion) {
          refEl.setAttribute('opacity', '0');
          continue;
        }
        const phase = (tSec * 0.18 + rIdx * 0.45) % 1;
        const easedT = easeCosine01(phase);
        const pos = pointOnQuadBezier(rib.p0, rib.p1, rib.p2, easedT);
        refEl.setAttribute('cx', pos.x.toFixed(2));
        refEl.setAttribute('cy', pos.y.toFixed(2));
        refEl.setAttribute('opacity', (fadeSine01(phase) * 0.85).toFixed(3));
      }

      // Orbiting destiny sparks around Grade 12 sun
      for (let f = 0; f < FATE_PARTICLES.length; f += 1) {
        const fpEl = fateParticleRefs.current[f];
        if (!fpEl) continue;
        if (reduceMotion) {
          fpEl.setAttribute('opacity', '0');
          continue;
        }
        const fp = FATE_PARTICLES[f];
        const theta = tSec * fp.speed + fp.phase;
        const fx = CX + fp.radius * Math.cos(theta);
        const fy = CY + fp.radius * Math.sin(theta);
        const pulse = 0.55 + 0.45 * Math.sin(tSec * 2.8 + fp.phase * 3);
        fpEl.setAttribute('transform', `translate(${fx.toFixed(2)}, ${fy.toFixed(2)})`);
        fpEl.setAttribute('opacity', pulse.toFixed(3));
      }

      // Compute 6 faceted main star positions + simultaneous opposite-pair highlights
      const starPositions = starPositionsRef.current;
      const currentActiveIdx = activeIndexRef.current;
      const currentOppositeIdx = getOppositeStarIndex(currentActiveIdx, 6);

      for (let i = 0; i < 6; i += 1) {
        const isTargetActive = i === currentActiveIdx || i === currentOppositeIdx;
        const nextProg = reduceMotion
          ? isTargetActive
            ? 1
            : 0
          : stepLinearProgress(
              state.starProgress[i],
              isTargetActive,
              dt,
              STAR_GROW_DURATION_SEC,
              STAR_SHRINK_DURATION_SEC,
            );
        state.starProgress[i] = nextProg;
        state.starHighlights[i] = reduceMotion
          ? nextProg
          : isTargetActive
            ? easeOutCubic01(nextProg)
            : easeInOutQuad01(nextProg);
        const h = state.starHighlights[i];

        const angleDeg = i * 60 + state.groupRotation;
        const rad = ((angleDeg - 90) * Math.PI) / 180;
        const radius = STAR_ORBIT_RADII[i];
        const sx = CX + radius * Math.cos(rad);
        const sy = CY + radius * Math.sin(rad);
        starPositions[i].x = sx;
        starPositions[i].y = sy;

        const sg = starGroupRefs.current[i];
        if (sg) {
          sg.setAttribute('transform', `translate(${sx.toFixed(2)} ${sy.toFixed(2)})`);
        }

        const glow = starGlowRefs.current[i];
        if (glow) {
          glow.setAttribute('r', (12 + h * 18).toFixed(2));
          glow.setAttribute('fill-opacity', (0.2 + h * 0.44).toFixed(3));
        }

        const innerGlow = starInnerGlowRefs.current[i];
        if (innerGlow) {
          innerGlow.setAttribute('r', (5.5 + h * 9.5).toFixed(2));
          innerGlow.setAttribute('fill-opacity', (0.1 + h * 0.56).toFixed(3));
        }

        const flare = starFlareRefs.current[i];
        if (flare) {
          const flareScale = 0.28 + h * 1.02;
          flare.setAttribute('transform', `scale(${flareScale.toFixed(3)})`);
          flare.setAttribute('opacity', (h * 0.94).toFixed(3));
        }

        const crest = starCrestRefs.current[i];
        if (crest) {
          const starScale = 0.74 + h * 0.68;
          crest.setAttribute('transform', `scale(${starScale.toFixed(3)})`);
        }

        const lbl = starLabelRefs.current[i];
        if (lbl) {
          const targetLabelY = -(15.5 + h * 6.5);
          if (Math.abs(targetLabelY - starLabelYRef.current[i]) > 0.015) {
            starLabelYRef.current[i] = targetLabelY;
            const labelScale = 0.96 + h * 0.08;
            lbl.setAttribute(
              'transform',
              `translate(0 ${targetLabelY.toFixed(2)}) scale(${labelScale.toFixed(3)})`,
            );
            lbl.setAttribute('opacity', (0.86 + h * 0.14).toFixed(3));
          }
          const isHighlighted = h > 0.45;
          if (starLabelActiveRef.current[i] !== isHighlighted) {
            starLabelActiveRef.current[i] = isHighlighted;
            lbl.setAttribute('fill', isHighlighted ? '#FFE27A' : '#F8EAD0');
          }
        }

        const spoke = spokeRefs.current[i];
        if (spoke) {
          spoke.setAttribute('x1', String(CX));
          spoke.setAttribute('y1', String(CY));
          spoke.setAttribute('x2', sx.toFixed(2));
          spoke.setAttribute('y2', sy.toFixed(2));
          spoke.setAttribute('stroke-width', (1.15 + h * 1.25).toFixed(2));
          spoke.setAttribute('stroke-opacity', (0.32 + h * 0.68).toFixed(3));
          spoke.setAttribute('stroke', h > 0.45 ? '#FFE27A' : '#FFF4D6');
        }
      }

      // Hexagram star-to-star lines
      for (let eIdx = 0; eIdx < HEXAGRAM_EDGES.length; eIdx += 1) {
        const [a, b] = HEXAGRAM_EDGES[eIdx];
        const pA = starPositions[a];
        const pB = starPositions[b];
        const edgeBoost = Math.max(state.starHighlights[a], state.starHighlights[b]);
        const hl = hexLineRefs.current[eIdx];
        if (hl) {
          hl.setAttribute('x1', pA.x.toFixed(2));
          hl.setAttribute('y1', pA.y.toFixed(2));
          hl.setAttribute('x2', pB.x.toFixed(2));
          hl.setAttribute('y2', pB.y.toFixed(2));
          hl.setAttribute('stroke-opacity', (0.2 + edgeBoost * 0.28).toFixed(3));
          hl.setAttribute('stroke-width', (0.9 + edgeBoost * 0.5).toFixed(2));
        }
      }

      // Slow, deliberate camera-focus reticle pull synchronized across both opposite stars
      if (state.burstAge < STAR_RETICLE_FOCUS_DURATION_SEC + 0.1) {
        state.burstAge += dt;
      }
      const focusState = computeCameraFocusReticle(
        state.burstAge,
        STAR_RETICLE_FOCUS_DURATION_SEC,
        tSec,
        reduceMotion,
      );
      const focusTargets = [currentActiveIdx, currentOppositeIdx];
      for (let rIdx = 0; rIdx < focusTargets.length; rIdx += 1) {
        const reticleEl = starReticleRefs.current[rIdx];
        const targetPos = starPositions[focusTargets[rIdx]];
        if (reticleEl && targetPos) {
          const retRot = focusState.rotationDeg + (rIdx === 1 ? 180 : 0);
          reticleEl.setAttribute(
            'transform',
            `translate(${targetPos.x.toFixed(2)} ${targetPos.y.toFixed(2)}) rotate(${retRot.toFixed(2)}) scale(${focusState.scale.toFixed(3)})`,
          );
          reticleEl.setAttribute('opacity', focusState.opacity.toFixed(3));
        }
      }

      // Nearest-sector constellation routing for BOTH opposite active stars
      const activeStarA = starPositions[currentActiveIdx];
      const activeStarB = starPositions[currentOppositeIdx];
      const angleA = currentActiveIdx * 60 + state.groupRotation;
      const angleB = currentOppositeIdx * 60 + state.groupRotation;
      const sectorIdxA = getNearestSkySectorIndex(angleA);
      const sectorIdxB = getNearestSkySectorIndex(angleB);

      if (sectorIdxA !== state.activeSectorIdx || sectorIdxB !== state.oppositeSectorIdx) {
        state.activeSectorIdx = sectorIdxA;
        state.oppositeSectorIdx = sectorIdxB;
        state.branchProgress = Math.min(state.branchProgress, 0.35);
      }

      state.branchProgress = reduceMotion
        ? 1
        : Math.min(1, state.branchProgress + dt / 0.64);

      const desk = isDesktopRef.current;
      const activeCatA = state.activeCategoryId;
      const activeCatB = state.oppositeCategoryId;
      const catItemsA = categoryItemsMapRef.current[activeCatA] ?? [];
      const catItemsB = categoryItemsMapRef.current[activeCatB] ?? [];
      const sectorA = SKY_SECTORS[sectorIdxA];
      const sectorB = SKY_SECTORS[sectorIdxB];
      const activeEdgesA = getSkySectorEdges(sectorIdxA, catItemsA.length);
      const activeEdgesB = getSkySectorEdges(sectorIdxB, catItemsB.length);
      const slots = skySlotsRef.current;

      const boundKey = `${activeCatA}:${sectorIdxA}:${activeCatB}:${sectorIdxB}:${desk ? 'd' : 'm'}:${lang}`;
      if (state.lastBoundKey !== boundKey) {
        state.lastBoundKey = boundKey;
        for (let sIdx = 0; sIdx < slots.length; sIdx += 1) {
          const slot = slots[sIdx];
          const isMatchedA =
            slot.sectorIndex === sectorIdxA && slot.slotIndex < catItemsA.length;
          const isMatchedB =
            slot.sectorIndex === sectorIdxB && slot.slotIndex < catItemsB.length;
          const lbl = skyDotLabelRefs.current[sIdx];

          if (lbl) {
            if (isMatchedA) {
              const item = catItemsA[slot.slotIndex];
              lbl.textContent = desk ? item.label : item.shortLabel;
            } else if (isMatchedB) {
              const item = catItemsB[slot.slotIndex];
              lbl.textContent = desk ? item.label : item.shortLabel;
            } else {
              lbl.textContent = '';
            }
          }
        }
      }

      // Update pooled constellation branch lines for both opposite clusters
      for (let eIdx = 0; eIdx < MAX_EDGE_POOL; eIdx += 1) {
        const lineEl = edgePoolRefs.current[eIdx];
        if (!lineEl) continue;
        const isSecondCluster = eIdx >= EDGE_SLOTS_PER_STAR;
        const localIdx = isSecondCluster ? eIdx - EDGE_SLOTS_PER_STAR : eIdx;
        const edge = isSecondCluster ? activeEdgesB[localIdx] : activeEdgesA[localIdx];
        const clusterSector = isSecondCluster ? sectorB : sectorA;
        const originStar = isSecondCluster ? activeStarB : activeStarA;

        if (!edge || !clusterSector) {
          lineEl.setAttribute('stroke-opacity', '0');
          continue;
        }
        const toSlot = clusterSector.slots[edge.toSlotIndex];
        if (!toSlot) {
          lineEl.setAttribute('stroke-opacity', '0');
          continue;
        }
        const toPos = desk ? toSlot.desktop : toSlot.mobile;
        let fromPos: { x: number; y: number } = originStar;
        if (edge.fromSlotIndex !== null) {
          const fromSlot = clusterSector.slots[edge.fromSlotIndex];
          if (fromSlot) {
            fromPos = desk ? fromSlot.desktop : fromSlot.mobile;
          }
        }

        const segDelay = (edge.order / 6) * 0.2;
        const segRaw = Math.max(0, Math.min(1, (state.branchProgress - segDelay) / 0.72));
        const easedSeg = 1 - Math.pow(1 - segRaw, 2.2);

        if (edge.isChord) {
          const chordAlpha = Math.max(0, (easedSeg - 0.5) / 0.5);
          lineEl.setAttribute('x1', fromPos.x.toFixed(2));
          lineEl.setAttribute('y1', fromPos.y.toFixed(2));
          lineEl.setAttribute('x2', toPos.x.toFixed(2));
          lineEl.setAttribute('y2', toPos.y.toFixed(2));
          lineEl.setAttribute('stroke', '#F2B705');
          lineEl.setAttribute('stroke-width', '0.9');
          lineEl.setAttribute('stroke-opacity', (0.42 * chordAlpha).toFixed(3));
        } else {
          lineEl.setAttribute('x1', fromPos.x.toFixed(2));
          lineEl.setAttribute('y1', fromPos.y.toFixed(2));
          lineEl.setAttribute(
            'x2',
            (fromPos.x + (toPos.x - fromPos.x) * easedSeg).toFixed(2),
          );
          lineEl.setAttribute(
            'y2',
            (fromPos.y + (toPos.y - fromPos.y) * easedSeg).toFixed(2),
          );
          lineEl.setAttribute('stroke', '#FFE27A');
          lineEl.setAttribute('stroke-width', desk ? '1.35' : '1.1');
          lineEl.setAttribute('stroke-opacity', (0.86 * easedSeg).toFixed(3));
        }
      }

      // Smooth overlapping activation easing across all 36 sky dots
      const glowCache = dotActivationRef.current;
      for (let dIdx = 0; dIdx < slots.length; dIdx += 1) {
        const slot = slots[dIdx];
        const isLit =
          (slot.sectorIndex === sectorIdxA && slot.slotIndex < catItemsA.length) ||
          (slot.sectorIndex === sectorIdxB && slot.slotIndex < catItemsB.length);
        const segDelay = (slot.slotIndex / 6) * 0.2;
        const segReady = Math.max(0, Math.min(1, (state.branchProgress - segDelay) / 0.72));
        const targetGlow = isLit ? 1 - Math.pow(1 - segReady, 2.2) : 0;

        const prevGlow = glowCache[dIdx];
        const nextGlow = reduceMotion
          ? targetGlow
          : expApproach(prevGlow < 0 ? 0 : prevGlow, targetGlow, isLit ? 11.0 : 5.2, dt);

        const settledValue = Math.abs(nextGlow - targetGlow) < 0.02 ? targetGlow : nextGlow;
        if (settledValue === prevGlow) {
          continue;
        }
        glowCache[dIdx] = settledValue;

        const aura = skyDotAuraRefs.current[dIdx];
        const core = skyDotCoreRefs.current[dIdx];
        const lbl = skyDotLabelRefs.current[dIdx];

        if (aura) {
          aura.setAttribute('r', (3 + settledValue * (desk ? 6.2 : 4.5)).toFixed(2));
          aura.setAttribute('fill-opacity', (settledValue * 0.28).toFixed(3));
        }
        if (core) {
          const baseDotR = 1.85;
          const activeDotR = desk ? 4.0 : 3.2;
          core.setAttribute('r', (baseDotR + settledValue * (activeDotR - baseDotR)).toFixed(2));
          core.setAttribute('fill', settledValue > 0.35 ? '#FFF4D6' : '#FFE27A');
          core.setAttribute('fill-opacity', (0.36 + settledValue * 0.64).toFixed(3));
          core.setAttribute('stroke-opacity', settledValue.toFixed(3));
        }
        if (lbl) {
          if (!isLit || settledValue <= 0.14) {
            lbl.setAttribute('opacity', '0');
            lbl.style.visibility = 'hidden';
          } else {
            const labelAlpha = Math.min(1, (settledValue - 0.14) / 0.86);
            lbl.setAttribute('opacity', labelAlpha.toFixed(3));
            lbl.style.visibility = 'visible';
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const syncRingPlayState = (running: boolean) => {
      if (zoltraakRingRef.current) {
        zoltraakRingRef.current.style.animationPlayState = running ? 'running' : 'paused';
      }
    };

    const startLoop = () => {
      if (!shouldRunLoop()) return;
      syncRingPlayState(true);
      if (rafId !== 0) return;
      const now = performance.now();
      if (pausedAt > 0) {
        state.lastAutoStepAt += Math.max(0, now - pausedAt);
        pausedAt = 0;
      }
      lastTs = now;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      syncRingPlayState(false);
      if (pausedAt === 0) {
        pausedAt = performance.now();
      }
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (shouldRunLoop()) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (rootRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          inViewport = entry.isIntersecting;
          if (shouldRunLoop()) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.01 },
      );
      observer.observe(rootRef.current);
    }

    startLoop();

    return () => {
      stopLoop();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [lang, reduceMotion]);

  const activeStation = STATION_LABELS[activeIndex];
  const oppositeStation = STATION_LABELS[getOppositeStarIndex(activeIndex, STATION_LABELS.length)];

  return (
    <div ref={rootRef} className="relative w-full">
      <span
        className="sr-only"
        data-testid="active-constellation-category"
        data-active-pair={`${activeStation.id},${oppositeStation.id}`}
      >
        {activeStation.shortLabel} &amp; {oppositeStation.shortLabel}
      </span>

      {/* =====================================================================
          HERO STELLAR CONSTELLATION & CEL-SHADED 8-RAY SUN (Full-Scale Showcase)
         ===================================================================== */}
      <figure className="relative z-10 m-0 -mt-6 sm:-mt-9 lg:-mt-12 flex w-full flex-col items-center justify-center overflow-visible">
        <figcaption className="sr-only">{copy.ariaLabel}</figcaption>

        <div className="pointer-events-none relative z-10 w-[356px] max-w-[95vw] sm:w-[464px] lg:w-[508px] select-none rounded-full">
          {/* Subtle Zoltraak outer ring (pauses automatically off-screen without resetting) */}
          <div
            ref={zoltraakRingRef}
            aria-hidden="true"
            style={{
              animationPlayState: reduceMotion ? 'paused' : 'running',
            }}
            className={`pointer-events-none absolute inset-[4%] h-[92%] w-[92%] select-none opacity-[0.19] transform-gpu ${
              reduceMotion ? '' : 'animate-[spin_90s_linear_infinite]'
            }`}
          >
            <img
              src="/assets/fandom/zoltraak-outer.png"
              alt=""
              width={468}
              height={468}
              fetchPriority="high"
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="h-full w-full object-contain"
            />
          </div>

          {/* Subdued smoked-amber depth aura (zero washed-out center brightness) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[8%] rounded-full"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(168, 108, 28, 0.11) 0%, rgba(112, 68, 20, 0.055) 38%, rgba(28, 15, 7, 0.02) 64%, transparent 76%)',
            }}
          />

          <svg
            viewBox="0 0 340 380"
            role="img"
            aria-label="Grade 12 Stellar Constellation Emblem"
            className="relative z-10 h-auto w-full select-none overflow-visible"
          >
            <title>SHS Exit Grade 12 Stellar Constellation</title>
            <desc>
              Automated rotating constellation emblem highlighting Academic, TechPro,
              College, TESDA, Careers, and Strand pathways across the surrounding starfield.
            </desc>

            <defs>
              <radialGradient id="star-shine-aura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.95" />
                <stop offset="32%" stopColor="#FFE27A" stopOpacity="0.6" />
                <stop offset="68%" stopColor="#F2B705" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#F2B705" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="hero-center-depth-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#D49A3A" stopOpacity="0.10" />
                <stop offset="48%" stopColor="#7C4A15" stopOpacity="0.045" />
                <stop offset="100%" stopColor="#160B06" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="centerpiece-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF7" stopOpacity="0.42" />
                <stop offset="38%" stopColor="#FFE27A" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#F2B705" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="centerpiece-gold-body" cx="50%" cy="50%" r="54%">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="32%" stopColor="#FFE68A" />
                <stop offset="68%" stopColor="#E5A717" />
                <stop offset="100%" stopColor="#B8710B" />
              </radialGradient>
              <radialGradient id="centerpiece-core-shine" cx="50%" cy="50%" r="52%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                <stop offset="48%" stopColor="#FFFBEB" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#FFE27A" stopOpacity="0.72" />
              </radialGradient>
            </defs>

            {/* Static astronomical cartography depth underlay */}
            <g aria-hidden="true">
              <circle cx={CX} cy={CY} r="168" fill="url(#hero-center-depth-glow)" />
              <circle
                cx={CX}
                cy={CY}
                r="164"
                fill="none"
                stroke="#FDE68A"
                strokeWidth="0.6"
                strokeOpacity="0.14"
              />
              <circle
                cx={CX}
                cy={CY}
                r="160"
                fill="none"
                stroke="#FDE68A"
                strokeWidth="1.2"
                strokeDasharray="1 11.4"
                strokeOpacity="0.22"
              />
              <circle
                cx={CX}
                cy={CY}
                r="108"
                fill="none"
                stroke="#D49A3A"
                strokeWidth="0.65"
                strokeOpacity="0.16"
              />
              {/* Delicate compass construction octagram */}
              <polygon
                points={`${CX},${CY - 134} ${CX + 134},${CY} ${CX},${CY + 134} ${CX - 134},${CY}`}
                fill="none"
                stroke="#D49A3A"
                strokeWidth="0.55"
                strokeOpacity="0.10"
              />
              <rect
                x={CX - 94}
                y={CY - 94}
                width="188"
                height="188"
                fill="none"
                stroke="#D49A3A"
                strokeWidth="0.55"
                strokeOpacity="0.08"
              />
              <ellipse
                cx={CX}
                cy={CY}
                rx="154"
                ry="46"
                transform={`rotate(-18 ${CX} ${CY})`}
                fill="none"
                stroke="#FFE27A"
                strokeWidth="0.65"
                strokeOpacity="0.13"
              />
              <ellipse
                cx={CX}
                cy={CY}
                rx="150"
                ry="54"
                transform={`rotate(26 ${CX} ${CY})`}
                fill="none"
                stroke="#D49A3A"
                strokeWidth="0.65"
                strokeOpacity="0.12"
              />
            </g>

            {/* Quiet glint particle gliding along diagonal ribbons */}
            <g aria-hidden="true">
              {RIBBON_PATHS.map((_, idx) => (
                <circle
                  key={idx}
                  ref={(el) => {
                    ribbonParticleRefs.current[idx] = el;
                  }}
                  r="1.9"
                  fill="#FFF4D6"
                  opacity="0"
                />
              ))}
            </g>

            {/* Cardinal Waypoint Ticks at Perimeter */}
            <g aria-hidden="true" opacity="0.68">
              {[0, 90, 180, 270].map((deg) => (
                <g key={`hud-tick-${deg}`} transform={`rotate(${deg} ${CX} ${CY})`}>
                  <polygon
                    points={`${CX},${CY - 160} ${CX + 3},${CY - 154} ${CX},${CY - 148} ${CX - 3},${CY - 154}`}
                    fill="#FFE27A"
                    fillOpacity="0.82"
                  />
                </g>
              ))}
            </g>

            {/* 6 Concentric Rotating Rings */}
            <g aria-hidden="true">
              <g
                ref={(el) => {
                  ringRefs.current[0] = el;
                }}
              >
                <circle
                  cx={CX}
                  cy={CY}
                  r="150"
                  fill="none"
                  stroke="#B8741A"
                  strokeWidth="1.5"
                  strokeOpacity="0.72"
                  strokeDasharray="2 7"
                />
              </g>

              <g
                ref={(el) => {
                  ringRefs.current[1] = el;
                }}
              >
                <path
                  d={describeArc(CX, CY, 142, 18, 62)}
                  fill="none"
                  stroke="#FFE27A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeOpacity="0.78"
                />
              </g>

              <g
                ref={(el) => {
                  ringRefs.current[2] = el;
                }}
              >
                <circle
                  cx={CX}
                  cy={CY}
                  r="132"
                  fill="none"
                  stroke="#F2B705"
                  strokeWidth="0.9"
                  strokeOpacity="0.42"
                />
                <path
                  d={BEZEL_TICKS.minorPath}
                  fill="none"
                  stroke="#F2B705"
                  strokeWidth="0.8"
                  strokeOpacity="0.45"
                />
                <path
                  d={BEZEL_TICKS.majorPath}
                  fill="none"
                  stroke="#FFE27A"
                  strokeWidth="1.3"
                  strokeOpacity="0.78"
                />
              </g>

              <g
                ref={(el) => {
                  ringRefs.current[3] = el;
                }}
              >
                <circle
                  cx={CX}
                  cy={CY}
                  r="116"
                  fill="none"
                  stroke="#F2B705"
                  strokeWidth="3"
                  strokeOpacity="0.5"
                  strokeDasharray="90 28 30 18 50 40"
                />
              </g>

              <g
                ref={(el) => {
                  ringRefs.current[4] = el;
                }}
              >
                <circle
                  cx={CX}
                  cy={CY}
                  r="96"
                  fill="none"
                  stroke="#FFE27A"
                  strokeWidth="0.85"
                  strokeOpacity="0.6"
                  strokeDasharray="4 3"
                />
              </g>

              <g
                ref={(el) => {
                  ringRefs.current[5] = el;
                }}
              >
                <path
                  d={describeArc(CX, CY, 84, -35, 35)}
                  fill="none"
                  stroke="#FFF4D6"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeOpacity="0.86"
                />
              </g>
            </g>

            {/* 2 Asymmetric Celestial Ecliptic Orbits + Diamond Orbiters */}
            <g aria-hidden="true">
              {ATOM_ELLIPSES.map((atom, idx) => (
                <g key={idx}>
                  <g
                    ref={(el) => {
                      ellipseGroupRefs.current[idx] = el;
                    }}
                    transform={`rotate(${atom.initialTilt} ${CX} ${CY})`}
                  >
                    <ellipse
                      cx={CX}
                      cy={CY}
                      rx={atom.rx}
                      ry={atom.ry}
                      fill="none"
                      stroke={idx === 0 ? '#FFE27A' : '#F2B705'}
                      strokeWidth={idx === 0 ? '0.95' : '0.8'}
                      strokeOpacity={idx === 0 ? '0.45' : '0.35'}
                    />
                  </g>
                  <circle
                    ref={(el) => {
                      atomDotARefs.current[idx] = el;
                    }}
                    r="2.4"
                    fill="#FFF4D6"
                  />
                  <circle
                    ref={(el) => {
                      atomDotBRefs.current[idx] = el;
                    }}
                    r="1.7"
                    fill="#FFE27A"
                  />
                </g>
              ))}
            </g>

            {/* Celestial Star-Lock Camera-Focus Reticles (Dual Opposite Focus Boxes) */}
            <g aria-hidden="true">
              {[
                INITIAL_CONSTELLATION_GEOMETRY.starReticleTransform,
                INITIAL_CONSTELLATION_GEOMETRY.oppositeStarReticleTransform,
              ].map((initialTransform, rIdx) => (
                <g
                  key={`reticle-${rIdx}`}
                  ref={(el) => {
                    starReticleRefs.current[rIdx] = el;
                  }}
                  transform={`${initialTransform} scale(1.02)`}
                  opacity="0.9"
                >
                  <path
                    d="M -13 -6 L -13 -13 L -6 -13 M 6 -13 L 13 -13 L 13 -6 M 13 6 L 13 13 L 6 13 M -6 13 L -13 13 L -13 6"
                    fill="none"
                    stroke="#FFE27A"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polygon points="0,-17 2,-14.5 0,-12 -2,-14.5" fill="#FFFDF9" fillOpacity="0.9" />
                  <polygon points="0,17 2,14.5 0,12 -2,14.5" fill="#FFFDF9" fillOpacity="0.9" />
                </g>
              ))}
            </g>

            {/* Hub Hexagon + Inner Dashed Ring */}
            <g aria-hidden="true">
              <g ref={hubHexRef}>
                <polygon
                  points={regularHexagonPoints(CX, CY, 56)}
                  fill="none"
                  stroke="#FFE27A"
                  strokeWidth="1"
                  strokeOpacity="0.54"
                />
              </g>
              <g ref={hubDashRef}>
                <circle
                  cx={CX}
                  cy={CY}
                  r="47"
                  fill="none"
                  stroke="#F2B705"
                  strokeWidth="1.1"
                  strokeOpacity="0.72"
                  strokeDasharray="4 4"
                />
              </g>
            </g>

            {/* Subtle Orbiting Destiny Sparks */}
            <g aria-hidden="true">
              {FATE_PARTICLES.map((fp, fIdx) => (
                <g
                  key={`fate-${fIdx}`}
                  ref={(el) => {
                    fateParticleRefs.current[fIdx] = el;
                  }}
                  transform={`translate(${CX}, ${CY})`}
                  opacity="0.65"
                >
                  <circle cx="0" cy="0" r={fp.size * 1.9} fill={fp.color} fillOpacity="0.18" />
                  <circle cx="0" cy="0" r={fp.size} fill={fp.color} />
                </g>
              ))}
            </g>

            {/* Constellation Hexagram Lines & Spokes */}
            <g aria-hidden="true">
              {HEXAGRAM_EDGES.map(([a, b], idx) => {
                const edge = INITIAL_CONSTELLATION_GEOMETRY.hexagramEdges[idx];
                return (
                  <line
                    key={`hex-${a}-${b}`}
                    ref={(el) => {
                      hexLineRefs.current[idx] = el;
                    }}
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke="#F2B705"
                    strokeWidth="0.9"
                    strokeOpacity="0.22"
                  />
                );
              })}

              {STATION_LABELS.map((st, idx) => {
                const starPos = INITIAL_CONSTELLATION_GEOMETRY.stars[idx];
                return (
                  <line
                    key={`spoke-${st.id}`}
                    ref={(el) => {
                      spokeRefs.current[idx] = el;
                    }}
                    x1={CX}
                    y1={CY}
                    x2={starPos.x.toFixed(2)}
                    y2={starPos.y.toFixed(2)}
                    stroke="#FFF4D6"
                    strokeWidth="1.2"
                    strokeOpacity="0.35"
                  />
                );
              })}
            </g>

            {/* Pooled Omnidirectional Constellation Edges */}
            <g aria-hidden="true">
              {Array.from({ length: MAX_EDGE_POOL }, (_, eIdx) => (
                <line
                  key={`edge-pool-${eIdx}`}
                  ref={(el) => {
                    edgePoolRefs.current[eIdx] = el;
                  }}
                  stroke="#FFE27A"
                  strokeWidth="1.2"
                  strokeOpacity="0"
                />
              ))}
            </g>

            {/* Sky Field Dots & Labels */}
            <g aria-hidden="true">
              {skySlots.map((slot, idx) => {
                const placement = isDesktop ? slot.desktop : slot.mobile;
                const baseFontSize = isDesktop ? '10.5' : '8.5';

                return (
                  <g
                    key={slot.id}
                    data-sky-slot={slot.id}
                    transform={`translate(${placement.x} ${placement.y})`}
                  >
                    <circle
                      ref={(el) => {
                        skyDotAuraRefs.current[idx] = el;
                      }}
                      cx="0"
                      cy="0"
                      r="3"
                      fill="#F2B705"
                      fillOpacity="0"
                    />
                    <circle
                      ref={(el) => {
                        skyDotCoreRefs.current[idx] = el;
                      }}
                      cx="0"
                      cy="0"
                      r="1.85"
                      fill="#FFE27A"
                      fillOpacity="0.36"
                      stroke="#F2B705"
                      strokeWidth="1"
                      strokeOpacity="0"
                    />
                    <text
                      ref={(el) => {
                        skyDotLabelRefs.current[idx] = el;
                      }}
                      x={placement.labelDx}
                      y={placement.labelDy}
                      textAnchor={placement.labelAnchor}
                      fill="#FFE694"
                      fontSize={baseFontSize}
                      fontFamily="var(--font-display)"
                      fontWeight="500"
                      letterSpacing="0.025em"
                      opacity="0"
                      style={{
                        visibility: 'hidden',
                        textShadow: '0 1px 4px rgba(14, 8, 4, 0.96)',
                      }}
                    />
                  </g>
                );
              })}
            </g>

            {/* 8-Point Celestial Starburst & Orbital Emblem */}
            <g aria-hidden="true">
              <circle cx={CX} cy={CY} r="44" fill="url(#centerpiece-halo)" />

              {/* Counter-tilted broken outer ring & sweeping primary gold orbit */}
              <g transform={`rotate(33 ${CX} ${CY})`}>
                <ellipse
                  cx={CX}
                  cy={CY}
                  rx="36"
                  ry="12"
                  fill="none"
                  stroke="#EAB308"
                  strokeWidth="1.05"
                  strokeDasharray="20 6 10 8 18 7"
                  strokeOpacity="0.72"
                />
              </g>
              <g transform={`rotate(-43 ${CX} ${CY})`}>
                <ellipse
                  cx={CX}
                  cy={CY}
                  rx="39"
                  ry="11.5"
                  fill="none"
                  stroke="#D99B00"
                  strokeWidth="2.1"
                  strokeOpacity="0.82"
                />
                <ellipse
                  cx={CX}
                  cy={CY}
                  rx="38.2"
                  ry="10.8"
                  fill="none"
                  stroke="#FFE68A"
                  strokeWidth="0.75"
                  strokeOpacity="0.78"
                />
              </g>

              {/* Orbiting 4-point mini starlet on upper-right orbital intersection */}
              <g transform={`translate(${CX + 18.5} ${CY - 9.5}) rotate(14)`}>
                <path
                  d="M 0 -5.4 L 0.9 -0.9 L 5.4 0 L 0.9 0.9 L 0 5.4 L -0.9 0.9 L -5.4 0 L -0.9 -0.9 Z"
                  fill="#FFFDF5"
                  stroke="#D99B00"
                  strokeWidth="0.45"
                />
              </g>

              {/* Main 8-point concave celestial starburst + bright core */}
              <path
                d={CENTERPIECE_OUTER_STAR}
                fill="url(#centerpiece-gold-body)"
                stroke="#925407"
                strokeWidth="1"
                strokeLinejoin="round"
              />
              <path
                d={CENTERPIECE_INNER_STAR}
                fill="url(#centerpiece-core-shine)"
                stroke="#D48A10"
                strokeWidth="0.6"
                strokeLinejoin="round"
              />

              {/* Detached pinpoint tip accents past the 4 cardinal & 4 diagonal tips */}
              {PH_CARDINAL_DEGS.map((deg) => (
                <g key={`tip-card-${deg}`} transform={`rotate(${deg} ${CX} ${CY})`}>
                  <line
                    x1={CX}
                    y1={CY - 54}
                    x2={CX}
                    y2={CY - 56.4}
                    stroke="#FFE27A"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <circle cx={CX} cy={CY - 58.6} r="0.85" fill="#FFFDF5" />
                </g>
              ))}
              {PH_INTERCARDINAL_DEGS.map((deg) => (
                <g key={`tip-diag-${deg}`} transform={`rotate(${deg} ${CX} ${CY})`}>
                  <circle cx={CX} cy={CY - 33.8} r="1.05" fill="#FFE27A" />
                </g>
              ))}

              {/* Asymmetric 4-point sparkle satellites & gold dust motes */}
              <g fill="#FFE27A">
                <path d={`M ${CX - 25} ${CY - 23} l 1.0 3.2 l 3.2 1.0 l -3.2 1.0 l -1.0 3.2 l -1.0 -3.2 l -3.2 -1.0 l 3.2 -1.0 z`} opacity="0.92" />
                <path d={`M ${CX - 19.5} ${CY - 27.5} l 0.65 2.0 l 2.0 0.65 l -2.0 0.65 l -0.65 2.0 l -0.65 -2.0 l -2.0 -0.65 l 2.0 -0.65 z`} opacity="0.82" />
                <path d={`M ${CX + 16.5} ${CY + 24.5} l 0.9 2.9 l 2.9 0.9 l -2.9 0.9 l -0.9 2.9 l -0.9 -2.9 l -2.9 -0.9 l 2.9 -0.9 z`} opacity="0.9" />
                <path d={`M ${CX + 11.5} ${CY - 38.5} l 0.7 2.2 l 2.2 0.7 l -2.2 0.7 l -0.7 2.2 l -0.7 -2.2 l -2.2 -0.7 l 2.2 -0.7 z`} opacity="0.84" />
                <path d={`M ${CX - 28.5} ${CY + 10.5} l 0.65 2.0 l 2.0 0.65 l -2.0 0.65 l -0.65 2.0 l -0.65 -2.0 l -2.0 -0.65 l 2.0 -0.65 z`} opacity="0.78" />
                <circle cx={CX + 32} cy={CY - 9} r="1.35" opacity="0.85" />
                <circle cx={CX - 9} cy={CY + 41} r="1.45" opacity="0.82" />
                <circle cx={CX - 33} cy={CY - 31} r="0.9" fill="#FFFDF5" opacity="0.7" />
              </g>

              {/* Center Grade 12 Core Medallion */}
              <circle
                cx={CX}
                cy={CY}
                r="13"
                fill="#170B05"
                fillOpacity="0.68"
                stroke="#FFE27A"
                strokeWidth="0.9"
                strokeOpacity="0.9"
              />

              <text
                x={CX}
                y={CY - 2.6}
                textAnchor="middle"
                fill="#FFE27A"
                fontSize="4.1"
                fontFamily="var(--font-display)"
                fontWeight="700"
                letterSpacing="1.05"
              >
                GRADE
              </text>
              <text
                x={CX}
                y={CY + 8.6}
                textAnchor="middle"
                fill="#FFFDF9"
                fontSize="11.4"
                fontFamily="var(--font-display)"
                fontWeight="800"
                letterSpacing="0.02em"
              >
                12
              </text>
            </g>

            {/* Six Automated Constellation Stars */}
            <g>
              {STATION_LABELS.map((st, idx) => {
                const initiallyLit = idx === 0 || idx === 3;
                return (
                <g
                  key={st.id}
                  data-constellation-star={st.id}
                  ref={(el) => {
                    starGroupRefs.current[idx] = el;
                  }}
                  transform={INITIAL_CONSTELLATION_GEOMETRY.stars[idx].transform}
                >
                  <circle
                    ref={(el) => {
                      starGlowRefs.current[idx] = el;
                    }}
                    cx="0"
                    cy="0"
                    r={initiallyLit ? '30' : '12'}
                    fill="url(#star-shine-aura)"
                    fillOpacity={initiallyLit ? '0.64' : '0.22'}
                  />

                  <circle
                    ref={(el) => {
                      starInnerGlowRefs.current[idx] = el;
                    }}
                    cx="0"
                    cy="0"
                    r={initiallyLit ? '15' : '6'}
                    fill="#FFF8EE"
                    fillOpacity={initiallyLit ? '0.66' : '0.12'}
                  />

                  <g
                    ref={(el) => {
                      starFlareRefs.current[idx] = el;
                    }}
                    transform={initiallyLit ? 'scale(1.3)' : 'scale(0.28)'}
                    opacity={initiallyLit ? '0.94' : '0'}
                    aria-hidden="true"
                  >
                    <path
                      d="M 0 -25 Q 1.1 -1.1 25 0 Q 1.1 1.1 0 25 Q -1.1 1.1 -25 0 Q -1.1 -1.1 0 -25 Z"
                      fill="#FFFDF9"
                      fillOpacity="0.88"
                    />
                    <path
                      d="M -12 -12 L 0 -1.5 L 12 -12 L 1.5 0 L 12 12 L 0 1.5 L -12 12 L -1.5 0 Z"
                      fill="#FFE27A"
                      fillOpacity="0.65"
                    />
                  </g>

                  <g
                    ref={(el) => {
                      starCrestRefs.current[idx] = el;
                    }}
                    transform={initiallyLit ? 'scale(1.42)' : 'scale(0.74)'}
                  >
                    <path
                      d="M -5.5 -5.5 L 0 -1.8 L 5.5 -5.5 L 1.8 0 L 5.5 5.5 L 0 1.8 L -5.5 5.5 L -1.8 0 Z"
                      fill="#FFE27A"
                      fillOpacity="0.65"
                    />
                    <path
                      d="M 0 -11 Q 2.4 -2.4 11 0 Q 2.4 2.4 0 11 Q -2.4 2.4 -11 0 Q -2.4 -2.4 0 -11 Z"
                      fill="#FFF4D6"
                      stroke="#F2B705"
                      strokeWidth="1.05"
                    />
                    <path
                      d="M 0 -11 L 0 0 L 11 0 Q 2.4 -2.4 0 -11 Z"
                      fill="#FFE27A"
                      fillOpacity="0.55"
                    />
                    <path
                      d="M 11 0 L 0 0 L 0 11 Q 2.4 2.4 11 0 Z"
                      fill="#D99B00"
                      fillOpacity="0.45"
                    />
                    <circle cx="0" cy="0" r="2.3" fill="#FFFDF9" />
                  </g>

                  <text
                    ref={(el) => {
                      starLabelRefs.current[idx] = el;
                    }}
                    x="0"
                    y="0"
                    transform={
                      initiallyLit
                        ? 'translate(0 -22) scale(1.04)'
                        : 'translate(0 -15.5) scale(0.96)'
                    }
                    textAnchor="middle"
                    fill={initiallyLit ? '#FFE27A' : '#F8EAD0'}
                    fontSize="11.5"
                    fontFamily="var(--font-display)"
                    fontWeight="600"
                    letterSpacing="0.06em"
                    opacity={initiallyLit ? '1' : '0.86'}
                    style={{
                      textShadow: '0 1px 4px rgba(14, 8, 4, 0.96)',
                    }}
                  >
                    {st.shortLabel}
                  </text>
                </g>
                );
              })}
            </g>
          </svg>
        </div>
      </figure>

      {/* =====================================================================
          OVERLAPPING HERO TEXT & CTA BUTTONS (Layered cleanly over lower wheel)
         ===================================================================== */}
      {children && (
        <div className="pointer-events-none relative z-20 -mt-16 w-full sm:-mt-20 lg:-mt-24">
          {children}
        </div>
      )}
    </div>
  );
}
