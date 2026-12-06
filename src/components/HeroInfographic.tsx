import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  GraduationCap,
  Landmark,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getAllPrograms } from '../utils/directory';
import { TESDA_PROGRAMS } from '../data/tesda';
import { getHeroCenterDepthPng } from '../utils/heroBackdropPng';
import { GojoGlassesIcon } from './FandomMotifs';
import {
  CONSTELLATION_CATEGORY_IDS,
  EMBLEM_CENTER,
  SKY_SECTORS,
  STAR_ORBIT_RADII,
  easeCosine01,
  expApproach,
  fadeSine01,
  getAllSkySlots,
  getCategoryNodeItems,
  getNearestSkySectorIndex,
  getPointerAngleDeg,
  getSkySectorEdges,
  pointOnQuadBezier,
  pointOnTiltedEllipse,
  stepWheelInertia,
  wrapAngleDelta,
  type CategoryNodeItem,
  type ConstellationCategoryId,
} from '../utils/constellation';

const careerPathCount = new Set(
  TESDA_PROGRAMS.flatMap((program) => program.careerPaths),
).size;

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduceMotion = useReducedMotion();
  const prevValueRef = useRef(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!inView || reduceMotion) {
      node.textContent = String(value);
      prevValueRef.current = value;
      return;
    }
    const startVal = prevValueRef.current;
    const controls = animate(startVal, value, {
      duration: 0.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        node.textContent = String(Math.round(latest));
      },
      onComplete: () => {
        prevValueRef.current = value;
      },
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

const CX = EMBLEM_CENTER.x; // 170
const CY = EMBLEM_CENTER.y; // 190
const MAX_EDGE_POOL = 9;
const INITIAL_WHEEL_ROTATION_DEG = 28;

function getHubClientCoords(svgEl: SVGSVGElement | null): { x: number; y: number } | null {
  if (!svgEl) return null;
  const ctm = typeof svgEl.getScreenCTM === 'function' ? svgEl.getScreenCTM() : null;
  if (ctm) {
    return {
      x: ctm.a * CX + ctm.c * CY + ctm.e,
      y: ctm.b * CX + ctm.d * CY + ctm.f,
    };
  }
  const rect = svgEl.getBoundingClientRect();
  return {
    x: rect.left + rect.width * (CX / 340),
    y: rect.top + rect.height * (CY / 380),
  };
}

const HEXAGRAM_EDGES: readonly [number, number][] = [
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 0],
  [5, 1],
];

/** Orbiting Destiny Fate Sparks swirling around Grade 12 Sun ("deciding your fate") */
const FATE_PARTICLES = [
  { radius: 42, speed: 0.48, phase: 0.05, size: 1.7, color: '#FFFDF9' },
  { radius: 52, speed: 0.42, phase: 0.35, size: 2.2, color: '#FFFBEB' },
  { radius: 60, speed: -0.36, phase: 1.25, size: 1.6, color: '#FDE68A' },
  { radius: 68, speed: -0.32, phase: 0.8, size: 2.6, color: '#FACC15' },
  { radius: 76, speed: 0.35, phase: 5.0, size: 1.9, color: '#FEF08A' },
  { radius: 82, speed: -0.27, phase: 3.65, size: 1.5, color: '#FFF4D6' },
  { radius: 86, speed: 0.25, phase: 1.7, size: 2.0, color: '#FDE68A' },
  { radius: 94, speed: 0.31, phase: 4.55, size: 1.8, color: '#FACC15' },
  { radius: 98, speed: -0.29, phase: 5.8, size: 2.4, color: '#FFF8EE' },
  { radius: 104, speed: -0.22, phase: 2.4, size: 2.9, color: '#FFFBEB' },
  { radius: 112, speed: 0.24, phase: 0.65, size: 1.6, color: '#FDE68A' },
  { radius: 120, speed: 0.28, phase: 3.1, size: 2.3, color: '#F59E0B' },
  { radius: 126, speed: -0.21, phase: 1.95, size: 1.7, color: '#FFFDF9' },
  { radius: 136, speed: -0.18, phase: 4.2, size: 2.5, color: '#FACC15' },
  { radius: 142, speed: 0.19, phase: 2.85, size: 1.8, color: '#FEF08A' },
  { radius: 148, speed: -0.16, phase: 0.4, size: 2.1, color: '#FFE27A' },
  { radius: 152, speed: 0.15, phase: 5.35, size: 1.5, color: '#FFF8EE' },
  { radius: 156, speed: -0.14, phase: 3.9, size: 1.9, color: '#F59E0B' },
  { radius: 46, speed: -0.44, phase: 2.15, size: 1.5, color: '#FFE27A' },
  { radius: 64, speed: 0.38, phase: 4.85, size: 1.7, color: '#FFFDF9' },
  { radius: 90, speed: -0.33, phase: 0.95, size: 1.6, color: '#FACC15' },
  { radius: 130, speed: 0.22, phase: 5.55, size: 2.0, color: '#FFF4D6' },
];

const ATOM_ELLIPSES = [
  { initialTilt: -24, speedDeg: 4.5, rx: 146, ry: 42 },
  { initialTilt: 32, speedDeg: -3.2, rx: 138, ry: 52 },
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

const courseProfileCount = getAllPrograms().length;
const tesdaQualificationCount = TESDA_PROGRAMS.length;

interface CategoryStation {
  id: ConstellationCategoryId;
  shortLabel: string;
  title: string;
  count: number;
  unit: string;
  summary: string;
  hrefHash: string;
  Icon: LucideIcon;
}

const STATIONS: readonly CategoryStation[] = [
  {
    id: 'academic',
    shortLabel: 'Academic',
    title: 'Academic Track',
    count: 5,
    unit: 'Elective Clusters',
    summary: 'University-prep clusters spanning STEM, Business, Arts & Humanities.',
    hrefHash: '#/tracks',
    Icon: BookOpen,
  },
  {
    id: 'techpro',
    shortLabel: 'TechPro',
    title: 'TechPro Track',
    count: 10,
    unit: 'Elective Clusters',
    summary: 'Hands-on ICT, hospitality, health, and trades tied to college or TESDA.',
    hrefHash: '#/tracks/techpro',
    Icon: Wrench,
  },
  {
    id: 'college',
    shortLabel: 'College',
    title: 'College Courses',
    count: courseProfileCount,
    unit: 'Course Profiles',
    summary: 'Local Bataan & Pampanga degrees with tuition and PRC board info.',
    hrefHash: '#/universities',
    Icon: Landmark,
  },
  {
    id: 'tesda',
    shortLabel: 'TESDA',
    title: 'TESDA Skills',
    count: tesdaQualificationCount,
    unit: 'Qualifications',
    summary: 'TESDA National Certificate II & III programs across Bataan & Pampanga.',
    hrefHash: '#/tesda',
    Icon: GraduationCap,
  },
  {
    id: 'careers',
    shortLabel: 'Careers',
    title: 'Work & Biz Hubs',
    count: careerPathCount,
    unit: 'Work & Biz Hubs',
    summary: 'Jobs at AFAB/Clark plus DTI, DA & DOST youth startup grants.',
    hrefHash: '#/work-business',
    Icon: Briefcase,
  },
  {
    id: 'strand',
    shortLabel: 'Strand',
    title: 'Previous SHS Strands',
    count: 10,
    unit: 'Classic Strands',
    summary: 'ABM, HUMSS, STEM, GAS, TVL-HE, TVL-ICT, AFA, IA, Sports & Arts.',
    hrefHash: '#/strands',
    Icon: Compass,
  },
];

export function HeroInfographic({
  children,
}: {
  children?: ReactNode;
}) {
  const { t, lang } = useLanguage();
  const copy = t.home.infographic;
  const reduceMotion = Boolean(useReducedMotion());
  const heroDepthPng = useMemo(() => getHeroCenterDepthPng(), []);
  const stations = STATIONS;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 768px)').matches
      : true,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const handleChange = () => setIsDesktop(mq.matches);
    handleChange();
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
  const svgRef = useRef<SVGSVGElement>(null);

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

  // Six main constellation stars, lines, particles
  const spokeRefs = useRef<(SVGLineElement | null)[]>([]);
  const hexLineRefs = useRef<(SVGLineElement | null)[]>([]);
  const spokeParticleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const hexParticleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const starGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const starGlowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const starInnerGlowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const starFlareRefs = useRef<(SVGGElement | null)[]>([]);
  const starCrestRefs = useRef<(SVGGElement | null)[]>([]);
  const starLabelRefs = useRef<(SVGTextElement | null)[]>([]);

  // Switch burst rings
  const burstPrimaryRef = useRef<SVGCircleElement>(null);
  const burstSecondaryRef = useRef<SVGCircleElement>(null);

  // Pooled omnidirectional constellation lines & 36 shared sky dot slots
  const edgePoolRefs = useRef<(SVGLineElement | null)[]>([]);
  const skyDotGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const skyDotAuraRefs = useRef<(SVGCircleElement | null)[]>([]);
  const skyDotCoreRefs = useRef<(SVGCircleElement | null)[]>([]);
  const skyDotLabelRefs = useRef<(SVGTextElement | null)[]>([]);

  // Cached per-dot visual activation factor & dirty-check flags for zero wasted DOM writes
  const dotActivationRef = useRef<Float32Array>(new Float32Array(40));
  const starLabelActiveRef = useRef<boolean[]>([true, false, false, false, false, false]);

  // Interactive gesture & wheel-spin physics inside refs
  const animStateRef = useRef({
    inView: true,
    elapsed: 0,
    groupRotation: INITIAL_WHEEL_ROTATION_DEG,
    angularVelocity: 0,
    starHighlights: [1, 0, 0, 0, 0, 0] as number[],
    dragging: false,
    dragPointerId: -1,
    dragStartX: 0,
    dragStartY: 0,
    lastPointerAngleDeg: 0,
    lastPointerTime: 0,
    dragMoved: false,
    downStarIndex: null as number | null,
    downBranchHref: null as string | null,
    suppressClickUntil: 0,
    pauseAutoUntil: 0,
    lastAutoStepAt: 0,
    burstAge: 99,
    burstCleared: true,
    branchProgress: 1,
    activeCategoryId: CONSTELLATION_CATEGORY_IDS[0] as ConstellationCategoryId,
    activeSectorIdx: 0,
    lastBoundKey: '',
  });

  const activeStation = stations[activeIndex];
  const ActiveIcon = activeStation.Icon;

  const selectCategory = (index: number, fromUserInteraction: boolean) => {
    const safeIdx = ((index % stations.length) + stations.length) % stations.length;
    const state = animStateRef.current;
    if (safeIdx !== activeIndexRef.current) {
      // Illuminate & expand star in place WITHOUT rotating it to top!
      state.burstAge = 0;
      state.burstCleared = false;
      state.branchProgress = 0;
      state.activeCategoryId = stations[safeIdx].id;
      state.lastBoundKey = '';
      setActiveIndex(safeIdx);
    } else {
      state.branchProgress = Math.min(state.branchProgress, 0.35);
      state.burstAge = 0;
      state.burstCleared = false;
    }

    if (fromUserInteraction) {
      const now = performance.now();
      state.pauseAutoUntil = now + 6000;
      state.lastAutoStepAt = now;
    }
  };

  const handleStep = (delta: -1 | 1) => {
    selectCategory(activeIndex + delta, true);
  };

  // Visibility & IntersectionObserver pause guard
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        animStateRef.current.inView = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Main single requestAnimationFrame loop for rotations, stars, particles & omnidirectional constellations
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    const state = animStateRef.current;
    state.lastAutoStepAt = lastTs;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);

      if (document.visibilityState === 'hidden' || !state.inView) {
        lastTs = now;
        return;
      }

      const rawDt = (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      if (!reduceMotion) {
        state.elapsed += dt;
      }
      const tSec = state.elapsed;

      // Auto-advance highlight between stars every 6.5s when idle (keeps wheel where spun!)
      if (
        !reduceMotion &&
        !state.dragging &&
        Math.abs(state.angularVelocity) < 4 &&
        now >= state.pauseAutoUntil &&
        now - state.lastAutoStepAt >= 6500
      ) {
        const nextIdx = (activeIndexRef.current + 1) % CONSTELLATION_CATEGORY_IDS.length;
        state.lastAutoStepAt = now;
        state.burstAge = 0;
        state.burstCleared = false;
        state.branchProgress = 0;
        state.activeCategoryId = CONSTELLATION_CATEGORY_IDS[nextIdx];
        state.lastBoundKey = '';
        setActiveIndex(nextIdx);
      }

      // Free wheel angular inertia + subtle celestial drift when not spinning
      if (!state.dragging) {
        if (Math.abs(state.angularVelocity) > 0.01) {
          const nextSpin = stepWheelInertia(state.groupRotation, state.angularVelocity, dt, 3.0);
          state.groupRotation = nextSpin.groupRotationDeg;
          state.angularVelocity = nextSpin.angularVelocityDegPerSec;
        } else if (!reduceMotion && now >= state.pauseAutoUntil) {
          state.groupRotation += 1.6 * dt;
        }
      }

      // Rotate the 6 main ring layers
      const ringSpeeds = [2, -13, -3, 5, -7, 11];
      for (let i = 0; i < ringSpeeds.length; i += 1) {
        const el = ringRefs.current[i];
        if (el) {
          el.setAttribute(
            'transform',
            `rotate(${(ringSpeeds[i] * tSec).toFixed(2)} ${CX} ${CY})`,
          );
        }
      }

      // Rotate hub hexagon (-15 deg/s), dashed gold ring (+20 deg/s), & minor star crest (+5 deg/s)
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

      // Rotate the 2 asymmetric celestial ecliptic orbits + move opposing orbital points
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

      // Orbit ribbon particles gliding along the baked PNG diagonal ribbons
      for (let rIdx = 0; rIdx < RIBBON_PATHS.length; rIdx += 1) {
        const rib = RIBBON_PATHS[rIdx];
        for (let p = 0; p < 2; p += 1) {
          const refEl = ribbonParticleRefs.current[rIdx * 2 + p];
          if (!refEl) continue;
          if (reduceMotion) {
            refEl.setAttribute('opacity', '0');
            continue;
          }
          const speed = p === 0 ? 0.18 : 0.13;
          const phase = (tSec * speed + rIdx * 0.37 + p * 0.5) % 1;
          const easedT = easeCosine01(phase);
          const pos = pointOnQuadBezier(rib.p0, rib.p1, rib.p2, easedT);
          refEl.setAttribute('cx', pos.x.toFixed(2));
          refEl.setAttribute('cy', pos.y.toFixed(2));
          refEl.setAttribute('opacity', (fadeSine01(phase) * (p === 0 ? 0.92 : 0.72)).toFixed(3));
        }
      }

      // Destiny Fate Sparks swirling around Grade 12 Sun ("deciding your fate")
      for (let f = 0; f < FATE_PARTICLES.length; f += 1) {
        const el = fateParticleRefs.current[f];
        if (!el) continue;
        if (reduceMotion) {
          el.setAttribute('opacity', '0');
          continue;
        }
        const fp = FATE_PARTICLES[f];
        const theta = tSec * fp.speed + fp.phase;
        const fx = CX + fp.radius * Math.cos(theta);
        const fy = CY + fp.radius * Math.sin(theta);
        const pulse = 0.55 + 0.45 * Math.sin(tSec * 2.8 + fp.phase * 3);
        el.setAttribute('transform', `translate(${fx.toFixed(2)}, ${fy.toFixed(2)})`);
        el.setAttribute('opacity', pulse.toFixed(3));
      }

      // Compute 6 faceted main star positions + smooth scale highlights
      const starPositions: { x: number; y: number }[] = [];
      const currentActiveIdx = activeIndexRef.current;

      for (let i = 0; i < 6; i += 1) {
        const targetH = i === currentActiveIdx ? 1 : 0;
        state.starHighlights[i] = reduceMotion
          ? targetH
          : expApproach(state.starHighlights[i], targetH, 6.5, dt);
        const h = state.starHighlights[i];

        const angleDeg = i * 60 + state.groupRotation;
        const rad = ((angleDeg - 90) * Math.PI) / 180;
        const radius = STAR_ORBIT_RADII[i];
        const sx = CX + radius * Math.cos(rad);
        const sy = CY + radius * Math.sin(rad);
        starPositions.push({ x: sx, y: sy });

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
          const isUpper = sy <= CY + 14;
          const offsetY = isUpper ? -(15 + h * 9) : 22 + h * 7;
          const nudgeX = sx < 44 ? 14 : sx > 296 ? -14 : 0;
          lbl.setAttribute('x', nudgeX.toFixed(1));
          lbl.setAttribute('y', offsetY.toFixed(1));
          const isHighlighted = h > 0.45;
          if (starLabelActiveRef.current[i] !== isHighlighted) {
            starLabelActiveRef.current[i] = isHighlighted;
            lbl.setAttribute('fill', isHighlighted ? '#FFE27A' : '#F8EAD0');
            lbl.setAttribute('font-weight', isHighlighted ? '600' : '500');
          }
          lbl.setAttribute('opacity', (0.86 + h * 0.14).toFixed(3));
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

        for (let p = 0; p < 2; p += 1) {
          const spEl = spokeParticleRefs.current[i * 2 + p];
          if (!spEl) continue;
          if (reduceMotion) {
            spEl.setAttribute('opacity', '0');
            continue;
          }
          const speed = (p === 0 ? 0.44 : 0.31) * (1 + h * 0.45);
          const phase = (tSec * speed + i * 0.19 + p * 0.52) % 1;
          const u = easeCosine01(phase);
          spEl.setAttribute('cx', (CX + (sx - CX) * u).toFixed(2));
          spEl.setAttribute('cy', (CY + (sy - CY) * u).toFixed(2));
          spEl.setAttribute('r', (p === 0 ? 2.1 : 1.65).toFixed(2));
          spEl.setAttribute('opacity', (fadeSine01(phase) * (0.68 + h * 0.32)).toFixed(3));
        }
      }

      // Hexagram star-to-star lines + 1 particle each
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

        const hp = hexParticleRefs.current[eIdx];
        if (hp) {
          if (reduceMotion) {
            hp.setAttribute('opacity', '0');
          } else {
            const speed = 0.28 * (1 + edgeBoost * 0.35);
            const phase = (tSec * speed + eIdx * 0.23) % 1;
            const u = easeCosine01(phase);
            hp.setAttribute('cx', (pA.x + (pB.x - pA.x) * u).toFixed(2));
            hp.setAttribute('cy', (pA.y + (pB.y - pA.y) * u).toFixed(2));
            hp.setAttribute('opacity', (fadeSine01(phase) * (0.48 + edgeBoost * 0.38)).toFixed(3));
          }
        }
      }

      // Dual Switch Burst Rings on category switch
      if (state.burstAge < 2.2) {
        state.burstCleared = false;
        state.burstAge += dt;
        const b1 = burstPrimaryRef.current;
        if (b1) {
          const p1 = Math.min(1, state.burstAge / 1.6);
          const e1 = 1 - Math.pow(1 - p1, 2.5);
          b1.setAttribute('r', (34 + e1 * 124).toFixed(2));
          b1.setAttribute('opacity', ((1 - p1) * 0.78).toFixed(3));
        }
        const b2 = burstSecondaryRef.current;
        if (b2) {
          const age2 = Math.max(0, state.burstAge - 0.16);
          const p2 = Math.min(1, age2 / 1.75);
          const e2 = 1 - Math.pow(1 - p2, 2.4);
          b2.setAttribute('r', (34 + e2 * 116).toFixed(2));
          b2.setAttribute('opacity', (age2 > 0 ? (1 - p2) * 0.62 : 0).toFixed(3));
        }
      } else if (!state.burstCleared) {
        state.burstCleared = true;
        if (burstPrimaryRef.current) burstPrimaryRef.current.setAttribute('opacity', '0');
        if (burstSecondaryRef.current) burstSecondaryRef.current.setAttribute('opacity', '0');
      }

      // Dynamic Nearest-Sector Constellation Routing + Runtime Label Swapping
      const activeStar = starPositions[currentActiveIdx];
      const activeStarAngle = currentActiveIdx * 60 + state.groupRotation;
      const nearestSectorIdx = getNearestSkySectorIndex(activeStarAngle);

      if (nearestSectorIdx !== state.activeSectorIdx) {
        state.activeSectorIdx = nearestSectorIdx;
        // Re-draw constellation smoothly into the newly approached sky sector
        state.branchProgress = Math.min(state.branchProgress, 0.28);
      }

      state.branchProgress = reduceMotion
        ? 1
        : expApproach(state.branchProgress, 1, 5.2, dt);

      const desk = isDesktopRef.current;
      const activeCat = state.activeCategoryId;
      const catItems = categoryItemsMapRef.current[activeCat] ?? [];
      const activeSector = SKY_SECTORS[nearestSectorIdx];
      const activeEdges = getSkySectorEdges(nearestSectorIdx, catItems.length);
      const slots = skySlotsRef.current;

      // Sync text labels & clickable route links only when category, sector, or layout changes
      const boundKey = `${activeCat}:${nearestSectorIdx}:${desk ? 'd' : 'm'}:${lang}`;
      if (state.lastBoundKey !== boundKey) {
        state.lastBoundKey = boundKey;
        for (let sIdx = 0; sIdx < slots.length; sIdx += 1) {
          const slot = slots[sIdx];
          const isMatched =
            slot.sectorIndex === nearestSectorIdx && slot.slotIndex < catItems.length;
          const grp = skyDotGroupRefs.current[sIdx];
          const lbl = skyDotLabelRefs.current[sIdx];

          if (isMatched) {
            const item = catItems[slot.slotIndex];
            if (grp) {
              grp.setAttribute('data-branch-href', item.hrefHash);
              grp.style.pointerEvents = 'auto';
              grp.style.cursor = 'pointer';
            }
            if (lbl) {
              lbl.textContent = desk ? item.label : item.shortLabel;
            }
          } else {
            if (grp) {
              grp.setAttribute('data-branch-href', '');
              grp.style.pointerEvents = 'none';
              grp.style.cursor = 'default';
            }
            if (lbl) {
              lbl.textContent = '';
            }
          }
        }
      }

      // Update pooled edge lines connecting the illuminated star in-place -> nearest sky sector
      for (let eIdx = 0; eIdx < MAX_EDGE_POOL; eIdx += 1) {
        const lineEl = edgePoolRefs.current[eIdx];
        if (!lineEl) continue;
        const edge = activeEdges[eIdx];
        if (!edge || !activeSector) {
          lineEl.setAttribute('stroke-opacity', '0');
          continue;
        }
        const toSlot = activeSector.slots[edge.toSlotIndex];
        if (!toSlot) {
          lineEl.setAttribute('stroke-opacity', '0');
          continue;
        }
        const toPos = desk ? toSlot.desktop : toSlot.mobile;
        let fromPos: { x: number; y: number } = activeStar;
        if (edge.fromSlotIndex !== null) {
          const fromSlot = activeSector.slots[edge.fromSlotIndex];
          if (fromSlot) {
            fromPos = desk ? fromSlot.desktop : fromSlot.mobile;
          }
        }

        const segDelay = (edge.order / 6) * 0.25;
        const segRaw = Math.max(0, Math.min(1, (state.branchProgress - segDelay) / 0.75));
        const easedSeg = 1 - Math.pow(1 - segRaw, 2.2);

        if (edge.isChord) {
          const chordAlpha = Math.max(0, (easedSeg - 0.55) / 0.45);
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

      // Ease each of the 36 sky dots between quiet resting dot (0) and lit constellation node (1)
      const glowCache = dotActivationRef.current;
      for (let dIdx = 0; dIdx < slots.length; dIdx += 1) {
        const slot = slots[dIdx];
        const isLit =
          slot.sectorIndex === nearestSectorIdx && slot.slotIndex < catItems.length;
        const segDelay = (slot.slotIndex / 6) * 0.25;
        const segReady = Math.max(0, Math.min(1, (state.branchProgress - segDelay) / 0.75));
        const targetGlow = isLit ? 1 - Math.pow(1 - segReady, 2.2) : 0;

        const prevGlow = glowCache[dIdx];
        const nextGlow = reduceMotion
          ? targetGlow
          : expApproach(prevGlow, targetGlow, isLit ? 10.5 : 26.0, dt);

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
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [lang, reduceMotion]);

  // Track active pointer drag globally on window so fast iOS/Android/Desktop spins never cancel when leaving SVG edges
  const dragPointerMoveRef = useRef<(e: PointerEvent) => void>(() => {});
  const dragPointerUpRef = useRef<(e: PointerEvent) => void>(() => {});

  const handleWheelPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const state = animStateRef.current;
    const hub = getHubClientCoords(svgRef.current);
    const downTarget = e.target as Element | null;
    const starAttr = downTarget?.closest('[data-star-index]')?.getAttribute('data-star-index');
    const branchAttr = downTarget?.closest('[data-branch-href]')?.getAttribute('data-branch-href');

    state.downStarIndex =
      starAttr !== null && starAttr !== undefined && !Number.isNaN(Number(starAttr))
        ? Number(starAttr)
        : null;
    state.downBranchHref = branchAttr || null;
    state.dragging = true;
    state.dragPointerId = e.pointerId;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.dragMoved = false;
    state.angularVelocity = 0;
    state.lastPointerTime = performance.now();
    state.lastPointerAngleDeg = hub
      ? getPointerAngleDeg(e.clientX - hub.x, e.clientY - hub.y)
      : 0;
    state.pauseAutoUntil = state.lastPointerTime + 6000;
    setIsDragging(true);
  };

  const applyWheelPointerMove = (clientX: number, clientY: number, pointerId: number) => {
    const state = animStateRef.current;
    if (!state.dragging || state.dragPointerId !== pointerId) return;
    const dx = clientX - state.dragStartX;
    const dy = clientY - state.dragStartY;
    if (!state.dragMoved && Math.hypot(dx, dy) > 5) {
      state.dragMoved = true;
    }

    const hub = getHubClientCoords(svgRef.current);
    if (!hub) return;

    const radiusFromHub = Math.hypot(clientX - hub.x, clientY - hub.y);
    if (radiusFromHub < 8) return;

    const currentAngle = getPointerAngleDeg(clientX - hub.x, clientY - hub.y);
    const deltaAngle = wrapAngleDelta(state.lastPointerAngleDeg, currentAngle);
    const now = performance.now();

    if (state.dragMoved) {
      state.groupRotation += deltaAngle;
      const dtMs = Math.max(4, now - state.lastPointerTime);
      const instantVel = Math.max(-720, Math.min(720, (deltaAngle / dtMs) * 1000));
      state.angularVelocity = state.angularVelocity * 0.55 + instantVel * 0.45;
      state.pauseAutoUntil = now + 6000;
    }

    state.lastPointerAngleDeg = currentAngle;
    state.lastPointerTime = now;
  };

  const finishWheelPointerDrag = (
    clientX: number,
    clientY: number,
    pointerId: number,
    targetEl: EventTarget | null,
    isCancel = false,
  ) => {
    const state = animStateRef.current;
    if (!state.dragging || state.dragPointerId !== pointerId) return;
    state.dragging = false;
    state.dragPointerId = -1;
    setIsDragging(false);

    const downStar = state.downStarIndex;
    const downBranch = state.downBranchHref;
    state.downStarIndex = null;
    state.downBranchHref = null;

    if (isCancel) {
      state.angularVelocity = 0;
      return;
    }

    const now = performance.now();
    if (now - state.lastPointerTime > 85) {
      state.angularVelocity = 0;
    }

    state.suppressClickUntil = now + 220;

    if (state.dragMoved) {
      return;
    }

    const target = targetEl instanceof Element ? targetEl : null;
    const upEl =
      typeof document !== 'undefined' && (clientX !== 0 || clientY !== 0)
        ? document.elementFromPoint(clientX, clientY)
        : null;
    const starAttr =
      downStar !== null
        ? String(downStar)
        : target?.closest('[data-star-index]')?.getAttribute('data-star-index') ??
          upEl?.closest('[data-star-index]')?.getAttribute('data-star-index');
    if (starAttr !== null && starAttr !== undefined) {
      const idx = Number(starAttr);
      if (!Number.isNaN(idx)) {
        selectCategory(idx, true);
        return;
      }
    }
    const branchHref =
      downBranch ||
      target?.closest('[data-branch-href]')?.getAttribute('data-branch-href') ||
      upEl?.closest('[data-branch-href]')?.getAttribute('data-branch-href');
    if (branchHref) {
      window.location.hash = branchHref;
    }
  };

  dragPointerMoveRef.current = (e: PointerEvent) => {
    applyWheelPointerMove(e.clientX, e.clientY, e.pointerId);
  };
  dragPointerUpRef.current = (e: PointerEvent) => {
    finishWheelPointerDrag(e.clientX, e.clientY, e.pointerId, e.target, e.type === 'pointercancel');
  };

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => dragPointerMoveRef.current(e);
    const onEnd = (e: PointerEvent) => dragPointerUpRef.current(e);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [isDragging]);

  return (
    <div ref={rootRef} className="relative w-full">
      <span className="sr-only" data-testid="active-constellation-category">
        {activeStation.shortLabel}
      </span>

      {/* =====================================================================
          HERO STELLAR CONSTELLATION & CEL-SHADED 8-RAY SUN (Large Wheel Behind Lower Title)
         ===================================================================== */}
      <figure className="relative z-10 m-0 flex w-full flex-col items-center justify-center overflow-visible">
        <figcaption className="sr-only">{copy.ariaLabel}</figcaption>

        <div
          onPointerDown={handleWheelPointerDown}
          style={{ touchAction: 'none' }}
          className={`relative z-10 w-[356px] max-w-[95vw] sm:w-[464px] lg:w-[508px] select-none rounded-full ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Subtle Frieren Zoltraak outer sacred ring (GPU-composited PNG, 60fps) */}
          <img
            src="/assets/fandom/zoltraak-outer.png"
            alt=""
            decoding="async"
            draggable={false}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-[4%] h-[92%] w-[92%] select-none object-contain opacity-[0.19] ${
              reduceMotion ? '' : 'animate-[spin_90s_linear_infinite]'
            }`}
          />

          {/* Pre-rendered 60fps static cartography, Golden-Ratio spiral & horizon brackets PNG */}
          {heroDepthPng && (
            <img
              src={heroDepthPng}
              alt=""
              decoding="async"
              draggable={false}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain"
            />
          )}

          <svg
            ref={svgRef}
            viewBox="0 0 340 380"
            role="img"
            aria-label="Grade 12 Stellar Constellation Emblem"
            style={{ touchAction: 'none' }}
            className="relative z-10 h-auto w-full select-none overflow-visible"
          >
            {/* Full circular pointer hit surface so iOS WebKit & mobile browsers catch spin drags anywhere */}
            <circle cx={CX} cy={CY} r="176" fill="#000000" fillOpacity="0.001" pointerEvents="all" />
            <title>SHS Exit Grade 12 Stellar Constellation</title>
            <desc>
              Interactive rotating constellation emblem with Academic, TechPro, College,
              TESDA, Careers, and Strand stars connected across the surrounding starfield.
            </desc>

            <defs>
              <radialGradient id="star-shine-aura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.95" />
                <stop offset="32%" stopColor="#FFE27A" stopOpacity="0.6" />
                <stop offset="68%" stopColor="#F2B705" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#F2B705" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="mitya-spire-shade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFF4D6" />
                <stop offset="100%" stopColor="#C47D18" />
              </linearGradient>

              <radialGradient id="astrolabe-dial-core" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#462815" />
                <stop offset="65%" stopColor="#26140A" />
                <stop offset="100%" stopColor="#160B05" />
              </radialGradient>

              <linearGradient id="astrolabe-needle-ivory" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="52%" stopColor="#FFE99C" />
                <stop offset="100%" stopColor="#C9881E" />
              </linearGradient>
            </defs>

            {/* Traveling particles gliding cleanly along the static PNG diagonal ribbons */}
            <g aria-hidden="true">
              {RIBBON_PATHS.map((_, idx) => (
                <g key={idx}>
                  <circle
                    ref={(el) => {
                      ribbonParticleRefs.current[idx * 2] = el;
                    }}
                    r="2.2"
                    fill="#FFF4D6"
                    opacity="0"
                  />
                  <circle
                    ref={(el) => {
                      ribbonParticleRefs.current[idx * 2 + 1] = el;
                    }}
                    r="1.5"
                    fill="#FFE27A"
                    opacity="0"
                  />
                </g>
              ))}
            </g>

            {/* Intentional Anime / JRPG Cardinal Waypoint Ticks at Perimeter */}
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

            {/* 6 Concentric Rotating Rings (Watch-bezel consolidated to 2 <path> elements!) */}
            <g aria-hidden="true">
              {/* 1. Outer dashed ring r=150 (+2 deg/s) */}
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

              {/* 2. Light-yellow 44-deg arc r=142 (-13 deg/s) */}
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

              {/* 3. Watch-bezel 72-tick ring r=132 (-3 deg/s) — pooled into 2 <path> nodes */}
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

              {/* 4. Segmented heavy gold ring r=116 (+5 deg/s) */}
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

              {/* 5. Fine dotted ring r=96 (-7 deg/s) */}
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

              {/* 6. Bright 70-deg comet arc r=84 (+11 deg/s) */}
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

            {/* Magic Circle Burst Rings on Category Switch */}
            <g aria-hidden="true">
              <circle
                ref={burstPrimaryRef}
                cx={CX}
                cy={CY}
                r="34"
                fill="none"
                stroke="#FFF4D6"
                strokeWidth="1.6"
                opacity="0"
              />
              <circle
                ref={burstSecondaryRef}
                cx={CX}
                cy={CY}
                r="34"
                fill="none"
                stroke="#F2B705"
                strokeWidth="1.2"
                strokeDasharray="5 4"
                opacity="0"
              />
            </g>

            {/* Hub Hexagon (-15 deg/s) + Inner Dashed Ring (+20 deg/s) */}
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

            {/* Orbiting Destiny Fate Sparks / Embers ("deciding your fate") */}
            <g aria-hidden="true" pointerEvents="none">
              {FATE_PARTICLES.map((fp, fIdx) => (
                <g
                  key={`fate-${fIdx}`}
                  ref={(el) => {
                    fateParticleRefs.current[fIdx] = el;
                  }}
                  transform={`translate(${CX}, ${CY})`}
                  opacity="0.8"
                >
                  <circle cx="0" cy="0" r={fp.size * 2.2} fill={fp.color} fillOpacity="0.22" />
                  <circle cx="0" cy="0" r={fp.size} fill={fp.color} />
                  <path
                    d={`M 0 -${(fp.size * 1.8).toFixed(1)} L 0 ${(fp.size * 1.8).toFixed(1)} M -${(fp.size * 1.8).toFixed(1)} 0 L ${(fp.size * 1.8).toFixed(1)} 0`}
                    stroke="#FFFFFF"
                    strokeWidth="0.65"
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </g>

            {/* Constellation Hexagram Lines & Spokes + Traveling Particles */}
            <g aria-hidden="true">
              {HEXAGRAM_EDGES.map(([a, b], idx) => (
                <g key={`hex-${a}-${b}`}>
                  <line
                    ref={(el) => {
                      hexLineRefs.current[idx] = el;
                    }}
                    stroke="#F2B705"
                    strokeWidth="0.9"
                    strokeOpacity="0.22"
                  />
                  <circle
                    ref={(el) => {
                      hexParticleRefs.current[idx] = el;
                    }}
                    r="1.4"
                    fill="#FFE27A"
                    opacity="0"
                  />
                </g>
              ))}

              {stations.map((st, idx) => (
                <g key={`spoke-${st.id}`}>
                  <line
                    ref={(el) => {
                      spokeRefs.current[idx] = el;
                    }}
                    stroke="#FFF4D6"
                    strokeWidth="1.2"
                    strokeOpacity="0.35"
                  />
                  <circle
                    ref={(el) => {
                      spokeParticleRefs.current[idx * 2] = el;
                    }}
                    r="2.1"
                    fill="#FFF4D6"
                    opacity="0"
                  />
                  <circle
                    ref={(el) => {
                      spokeParticleRefs.current[idx * 2 + 1] = el;
                    }}
                    r="1.65"
                    fill="#FFE27A"
                    opacity="0"
                  />
                </g>
              ))}
            </g>

            {/* =================================================================
                OMNIDIRECTIONAL CONSTELLATION SKY FIELD (36 Pooled Sky Slots)
                - Quiet ambient dots until linked to the nearest illuminated main star
                - Labels & links dynamically update in RAF as the wheel rotates
               ================================================================= */}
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

            <g>
              {skySlots.map((slot, idx) => {
                const placement = isDesktop ? slot.desktop : slot.mobile;
                const baseFontSize = isDesktop ? '10.5' : '8.5';

                return (
                  <g
                    key={slot.id}
                    ref={(el) => {
                      skyDotGroupRefs.current[idx] = el;
                    }}
                    transform={`translate(${placement.x} ${placement.y})`}
                    data-branch-href=""
                    style={{
                      pointerEvents: 'none',
                    }}
                  >
                    {/* Tap hit zone active only when dynamically linked */}
                    <circle cx="0" cy="0" r={isDesktop ? '13' : '11'} fill="transparent" />

                    {/* Warm aura fading in smoothly via RAF when linked */}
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

                    {/* Ambient quiet sky dot -> bright constellation node when linked */}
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

                    {/* Crisp unstroked dynamic label swapped via RAF (lightweight CSS textShadow instead of slow SVG filter) */}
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
                        textShadow: '0 1px 4px rgba(14, 8, 4, 0.96), 0 0 2px rgba(14, 8, 4, 0.92)',
                      }}
                    />
                  </g>
                );
              })}
            </g>

            {/* =================================================================
                MINIMALIST CEL-SHADED 8-RAY PHILIPPINE SUN EMBLEM (JRPG Crest)
                - Open minimal smoked core (no heavy opaque brown disc!)
                - Sharp two-tone anime vector facets on 4 large + 4 small rays
               ================================================================= */}
            <g aria-hidden="true">
              {/* Rotating open filigree hexagon behind the 8-ray sun */}
              <g ref={hubMinorStarRef}>
                <polygon
                  points={regularHexagonPoints(CX, CY, 28.5)}
                  fill="none"
                  stroke="#FFE27A"
                  strokeWidth="0.7"
                  strokeOpacity="0.34"
                />
              </g>

              {/* 4 SMALLER Intercardinal Rays (45, 135, 225, 315 deg) — crisp 2-tone */}
              {PH_INTERCARDINAL_DEGS.map((deg) => (
                <g key={`minor-${deg}`} transform={`rotate(${deg} ${CX} ${CY})`}>
                  <path
                    d={`M ${CX} ${CY - 35} L ${CX} ${CY - 16.5} L ${CX - 3} ${CY - 16.5} Z`}
                    fill="#FFF4D6"
                  />
                  <path
                    d={`M ${CX} ${CY - 35} L ${CX + 3} ${CY - 16.5} L ${CX} ${CY - 16.5} Z`}
                    fill="#D99B00"
                  />
                </g>
              ))}

              {/* 4 BIGGER Primary Cardinal Tripartite Sun Rays (0, 90, 180, 270 deg) */}
              {PH_CARDINAL_DEGS.map((deg) => (
                <g key={`major-${deg}`} transform={`rotate(${deg} ${CX} ${CY})`}>
                  {/* Flanking Philippine Sun Side Sub-Rays */}
                  <path
                    d={`M ${CX - 7.8} ${CY - 37.5} L ${CX - 2.6} ${CY - 17} L ${CX - 5.4} ${CY - 16} Z`}
                    fill="#FFE27A"
                    stroke="#7D4E00"
                    strokeWidth="0.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${CX + 7.8} ${CY - 37.5} L ${CX + 5.4} ${CY - 16} L ${CX + 2.6} ${CY - 17} Z`}
                    fill="#D99B00"
                    stroke="#7D4E00"
                    strokeWidth="0.5"
                    strokeLinejoin="round"
                  />
                  {/* Central Sharp Two-Tone Cel-Shaded Blade */}
                  <path
                    d={`M ${CX} ${CY - 50} L ${CX} ${CY - 16.5} L ${CX - 3.8} ${CY - 16.5} Z`}
                    fill="#FFFDF9"
                  />
                  <path
                    d={`M ${CX} ${CY - 50} L ${CX + 3.8} ${CY - 16.5} L ${CX} ${CY - 16.5} Z`}
                    fill="#F2B705"
                  />
                  <path
                    d={`M ${CX} ${CY - 50} L ${CX + 3.8} ${CY - 16.5} L ${CX - 3.8} ${CY - 16.5} Z`}
                    fill="none"
                    stroke="#7D4E00"
                    strokeWidth="0.55"
                    strokeLinejoin="round"
                  />
                </g>
              ))}

              {/* Minimal Translucent Core Ring (Replaces heavy opaque AI dark slab) */}
              <circle
                cx={CX}
                cy={CY}
                r="16.2"
                fill="#160B05"
                fillOpacity="0.64"
                stroke="#FFE27A"
                strokeWidth="1.15"
                strokeOpacity="0.92"
              />

              <text
                x={CX}
                y={CY - 3.8}
                textAnchor="middle"
                fill="#FFE27A"
                fontSize="5.6"
                fontFamily="var(--font-display)"
                fontWeight="700"
                letterSpacing="1.8"
              >
                GRADE
              </text>
              <text
                x={CX}
                y={CY + 10.6}
                textAnchor="middle"
                fill="#FFFDF9"
                fontSize="14.2"
                fontFamily="var(--font-display)"
                fontWeight="800"
                letterSpacing="0.02em"
              >
                12
              </text>
            </g>

            {/* =================================================================
                SIX INTERACTIVE MAIN STARS (Shine + Illuminate, Zero Circles!)
               ================================================================= */}
            <g>
              {stations.map((st, idx) => (
                <g
                  key={st.id}
                  ref={(el) => {
                    starGroupRefs.current[idx] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${st.shortLabel} star`}
                  aria-pressed={idx === activeIndex}
                  data-star-index={idx}
                  onClick={() => {
                    if (performance.now() < animStateRef.current.suppressClickUntil) return;
                    selectCategory(idx, true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectCategory(idx, true);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Large reliable pointer hit target */}
                  <circle cx="0" cy="0" r="28" fill="#000" fillOpacity="0" pointerEvents="all" />

                  {/* Outer soft solar illumination aura (no hard circle border) */}
                  <circle
                    ref={(el) => {
                      starGlowRefs.current[idx] = el;
                    }}
                    cx="0"
                    cy="0"
                    r="12"
                    fill="url(#star-shine-aura)"
                    fillOpacity="0.22"
                  />

                  {/* Bright inner core light bloom */}
                  <circle
                    ref={(el) => {
                      starInnerGlowRefs.current[idx] = el;
                    }}
                    cx="0"
                    cy="0"
                    r="6"
                    fill="#FFF8EE"
                    fillOpacity="0.12"
                  />

                  {/* Radiant 4-point cross-shine light beams when star shines & illuminates */}
                  <g
                    ref={(el) => {
                      starFlareRefs.current[idx] = el;
                    }}
                    transform={idx === 0 ? 'scale(1.3)' : 'scale(0.28)'}
                    opacity={idx === 0 ? '0.94' : '0'}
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

                  {/* Sculpted Faceted 4-Point Celestial Star Jewel */}
                  <g
                    ref={(el) => {
                      starCrestRefs.current[idx] = el;
                    }}
                    transform={idx === 0 ? 'scale(1.4)' : 'scale(0.74)'}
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

                  {/* Crisp unstroked editorial display label with lightweight CSS textShadow */}
                  <text
                    ref={(el) => {
                      starLabelRefs.current[idx] = el;
                    }}
                    x="0"
                    y="-16"
                    textAnchor="middle"
                    fill="#F8EAD0"
                    fontSize="11.5"
                    fontFamily="var(--font-display)"
                    fontWeight="500"
                    letterSpacing="0.06em"
                    pointerEvents="all"
                    style={{
                      textShadow: '0 1px 4px rgba(14, 8, 4, 0.96), 0 0 2px rgba(14, 8, 4, 0.92)',
                    }}
                  >
                    {st.shortLabel}
                  </text>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </figure>

      {/* =====================================================================
          OVERLAPPING HERO TEXT & CTA BUTTONS (Layered cleanly over lower wheel)
         ===================================================================== */}
      {children && (
        <div className="pointer-events-none relative z-20 -mt-20 w-full sm:-mt-24 lg:-mt-28">
          {children}
        </div>
      )}
    </div>
  );
}
