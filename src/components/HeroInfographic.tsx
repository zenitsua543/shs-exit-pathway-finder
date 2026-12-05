import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react';
import {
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

const ATOM_ELLIPSES = [
  { initialTilt: 0, speedDeg: 6 },
  { initialTilt: 60, speedDeg: -4 },
  { initialTilt: 120, speedDeg: 9 },
] as const;

const ORBIT_RIBBONS = [
  {
    p0: { x: -26, y: 314 },
    p1: { x: 158, y: 218 },
    p2: { x: 364, y: 94 },
    d: 'M -26 314 Q 158 218 364 94',
    stroke: '#F2B705',
    dash: '6 5',
  },
  {
    p0: { x: -18, y: 98 },
    p1: { x: 170, y: 20 },
    p2: { x: 358, y: 108 },
    d: 'M -18 98 Q 170 20 358 108',
    stroke: '#FFE27A',
    dash: '4 6',
  },
] as const;

const MAGIC_CIRCLES = [
  { cx: 276, cy: 86, r: 34, s1: 22, s2: -35, stroke: '#FFE27A' },
  { cx: 54, cy: 322, r: 28, s1: -26, s2: 42, stroke: '#F2B705' },
  { cx: 300, cy: 332, r: 20, s1: 32, s2: -51, stroke: '#FFE27A' },
] as const;

const NODE_LINK_SYMBOLS = [
  { x: 254, y: 32, angle: -18, len: 16, scale: 0.95 },
  { x: 318, y: 148, angle: 34, len: 16, scale: 0.9 },
  { x: 22, y: 268, angle: 18, len: 20, scale: 1.05 },
  { x: 144, y: 22, angle: -8, len: 14, scale: 0.85 },
  { x: 222, y: 346, angle: -38, len: 16, scale: 0.95 },
] as const;

const SPARKLE_SPECS = [
  { x: 242, y: 46, size: 7, speed: 1.4, phase: 0.2 },
  { x: 294, y: 46, size: 8, speed: 1.15, phase: 1.6 },
  { x: 20, y: 214, size: 6.5, speed: 1.65, phase: 2.9 },
  { x: 324, y: 212, size: 7.5, speed: 1.3, phase: 4.1 },
  { x: 116, y: 352, size: 6.5, speed: 1.5, phase: 5.0 },
] as const;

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

interface CategoryStation {
  id: ConstellationCategoryId;
  shortLabel: string;
  title: string;
  count: number;
  unit: string;
  summary: string;
  Icon: LucideIcon;
}

export function HeroInfographic({ children }: { children?: ReactNode }) {
  const { t, lang } = useLanguage();
  const copy = t.home.infographic;
  const reduceMotion = Boolean(useReducedMotion());
  const courseProfileCount = getAllPrograms().length;
  const tesdaQualificationCount = TESDA_PROGRAMS.length;

  const stations: CategoryStation[] = useMemo(
    () => [
      {
        id: 'academic',
        shortLabel: 'Academic',
        title: 'Academic Track',
        count: 5,
        unit: 'Elective Clusters',
        summary:
          lang === 'fil'
            ? 'STEM, Business, Arts & Humanities patungong kolehiyo.'
            : 'University-prep clusters spanning STEM, Business, Arts & Humanities.',
        Icon: BookOpen,
      },
      {
        id: 'techpro',
        shortLabel: 'TechPro',
        title: 'TechPro Track',
        count: 10,
        unit: 'Elective Clusters',
        summary:
          lang === 'fil'
            ? 'ICT, Culinary, Health at trades na handa sa trabaho o kolehiyo.'
            : 'Hands-on ICT, hospitality, health, and trades tied to college or TESDA.',
        Icon: Wrench,
      },
      {
        id: 'college',
        shortLabel: 'College',
        title: copy.collegeTitle,
        count: courseProfileCount,
        unit: lang === 'fil' ? 'Kurso sa Kolehiyo' : 'Course Profiles',
        summary:
          lang === 'fil'
            ? 'Mga kurso at paaralan sa Bataan at Pampanga na may tuition guide.'
            : 'Local Bataan & Pampanga degrees with tuition and PRC board info.',
        Icon: Landmark,
      },
      {
        id: 'tesda',
        shortLabel: 'TESDA',
        title: copy.tesdaTitle,
        count: tesdaQualificationCount,
        unit: lang === 'fil' ? 'Mga Kwalipikasyon' : 'Qualifications',
        summary:
          lang === 'fil'
            ? 'Akreditadong NC II & III sa mga training center malapit sa atin.'
            : 'TESDA National Certificate II & III programs across Bataan & Pampanga.',
        Icon: GraduationCap,
      },
      {
        id: 'careers',
        shortLabel: 'Careers',
        title: copy.careerTitle,
        count: careerPathCount,
        unit: lang === 'fil' ? 'Landas sa Trabaho' : 'Career Horizons',
        summary:
          lang === 'fil'
            ? 'Mga posibleng trabaho at tinatayang pamasahe sa araw-araw.'
            : 'Post-SHS career horizons paired with daily commute & fare plans.',
        Icon: Briefcase,
      },
      {
        id: 'strand',
        shortLabel: 'Strand',
        title: lang === 'fil' ? 'Mga Dating SHS Strand' : 'Previous SHS Strands',
        count: 6,
        unit: lang === 'fil' ? 'SHS Strands' : 'Classic Strands',
        summary:
          lang === 'fil'
            ? 'ABM, HUMSS, STEM, TVL-HE, TVL-ICT at Sports para sa kasalukuyang Gr. 12.'
            : 'ABM, HUMSS, STEM, TVL-HE, TVL-ICT & Sports mapped for current Grade 12.',
        Icon: Compass,
      },
    ],
    [
      copy.careerTitle,
      copy.collegeTitle,
      copy.tesdaTitle,
      courseProfileCount,
      lang,
      tesdaQualificationCount,
    ],
  );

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
  const cropLeftRef = useRef<SVGGElement>(null);
  const cropRightRef = useRef<SVGGElement>(null);
  const magicInner1Refs = useRef<(SVGGElement | null)[]>([]);
  const magicInner2Refs = useRef<(SVGGElement | null)[]>([]);
  const sparkleRefs = useRef<(SVGGElement | null)[]>([]);

  // Atom dots & ribbon particles
  const atomDotARefs = useRef<(SVGCircleElement | null)[]>([]);
  const atomDotBRefs = useRef<(SVGCircleElement | null)[]>([]);
  const ribbonParticleRefs = useRef<(SVGCircleElement | null)[]>([]);

  // Six main constellation stars, lines, particles
  const spokeRefs = useRef<(SVGLineElement | null)[]>([]);
  const hexLineRefs = useRef<(SVGLineElement | null)[]>([]);
  const spokeParticleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const hexParticleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const starGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const starGlowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const starCrestRefs = useRef<(SVGGElement | null)[]>([]);
  const starHaloRefs = useRef<(SVGCircleElement | null)[]>([]);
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

  // Cached per-dot visual activation factor (0 = quiet dot, 1 = fully illuminated constellation node)
  const dotActivationRef = useRef<Float32Array>(new Float32Array(40));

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
      state.branchProgress = 0;
      state.activeCategoryId = stations[safeIdx].id;
      state.lastBoundKey = '';
      setActiveIndex(safeIdx);
    } else {
      state.branchProgress = Math.min(state.branchProgress, 0.35);
      state.burstAge = 0;
    }

    if (fromUserInteraction) {
      const now = performance.now();
      state.pauseAutoUntil = now + 6000;
      state.lastAutoStepAt = now;
    }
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

      // Off-center cropped rings
      if (cropLeftRef.current) {
        cropLeftRef.current.setAttribute(
          'transform',
          `rotate(${(1.6 * tSec).toFixed(2)} -20 160)`,
        );
      }
      if (cropRightRef.current) {
        cropRightRef.current.setAttribute(
          'transform',
          `rotate(${(-2.2 * tSec).toFixed(2)} 360 250)`,
        );
      }

      // Off-center Mitya magic circles
      for (let i = 0; i < MAGIC_CIRCLES.length; i += 1) {
        const mc = MAGIC_CIRCLES[i];
        const m1 = magicInner1Refs.current[i];
        const m2 = magicInner2Refs.current[i];
        if (m1) {
          m1.setAttribute(
            'transform',
            `rotate(${(mc.s1 * tSec).toFixed(2)} ${mc.cx} ${mc.cy})`,
          );
        }
        if (m2) {
          m2.setAttribute(
            'transform',
            `rotate(${(mc.s2 * tSec).toFixed(2)} ${mc.cx} ${mc.cy})`,
          );
        }
      }

      // Sparkle pulsing (4-point stars outside the main emblem)
      for (let i = 0; i < SPARKLE_SPECS.length; i += 1) {
        const sp = SPARKLE_SPECS[i];
        const el = sparkleRefs.current[i];
        if (!el) continue;
        const wave = reduceMotion ? 0.65 : 0.5 + 0.5 * Math.sin(tSec * sp.speed + sp.phase);
        const sc = 0.45 + wave * 0.65;
        const op = 0.3 + wave * 0.7;
        el.setAttribute(
          'transform',
          `translate(${sp.x} ${sp.y}) scale(${sc.toFixed(3)})`,
        );
        el.setAttribute('opacity', op.toFixed(3));
      }

      // Rotate the 3 tilted atomic ellipses + move 2 opposing orbiting dots on each
      for (let i = 0; i < ATOM_ELLIPSES.length; i += 1) {
        const atom = ATOM_ELLIPSES[i];
        const tiltNow = atom.initialTilt + atom.speedDeg * tSec;
        const eg = ellipseGroupRefs.current[i];
        if (eg) {
          eg.setAttribute('transform', `rotate(${tiltNow.toFixed(2)} ${CX} ${CY})`);
        }
        const angleA = tSec * (0.95 + i * 0.14) + i * 2.1;
        const angleB = -tSec * (0.68 + i * 0.11) + i * 1.4 + Math.PI;
        const ptA = pointOnTiltedEllipse(CX, CY, 140, 48, tiltNow, angleA);
        const ptB = pointOnTiltedEllipse(CX, CY, 140, 48, tiltNow, angleB);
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

      // Orbit ribbon particles (2 particles per diagonal light path)
      for (let rIdx = 0; rIdx < ORBIT_RIBBONS.length; rIdx += 1) {
        const rib = ORBIT_RIBBONS[rIdx];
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
          glow.setAttribute('r', (11 + h * 12).toFixed(2));
          glow.setAttribute('fill-opacity', (0.2 + h * 0.28).toFixed(3));
        }

        const crest = starCrestRefs.current[i];
        if (crest) {
          const starScale = 0.72 + h * 0.72;
          crest.setAttribute('transform', `scale(${starScale.toFixed(3)})`);
        }

        const halo = starHaloRefs.current[i];
        if (halo) {
          halo.setAttribute('opacity', (h * 0.96).toFixed(3));
          halo.setAttribute('transform', `rotate(${(24 * tSec).toFixed(1)})`);
        }

        const lbl = starLabelRefs.current[i];
        if (lbl) {
          const isUpper = sy <= CY + 14;
          const offsetY = isUpper ? -(15 + h * 9) : 22 + h * 7;
          const nudgeX = sx < 44 ? 14 : sx > 296 ? -14 : 0;
          lbl.setAttribute('x', nudgeX.toFixed(1));
          lbl.setAttribute('y', offsetY.toFixed(1));
          lbl.setAttribute('fill', h > 0.45 ? '#FFE27A' : '#F8EAD0');
          lbl.setAttribute('font-weight', h > 0.45 ? '600' : '500');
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
      } else {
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
          lineEl.setAttribute('stroke-width', '0.85');
          lineEl.setAttribute('stroke-dasharray', 'none');
          lineEl.setAttribute('stroke-opacity', (0.34 * chordAlpha).toFixed(3));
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
          lineEl.setAttribute('stroke-width', desk ? '1.25' : '1.05');
          lineEl.setAttribute('stroke-dasharray', desk ? '3.5 3' : '2.8 2.5');
          lineEl.setAttribute('stroke-opacity', (0.8 * easedSeg).toFixed(3));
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

  // Circular wheel-spin drag & click handling around hub center
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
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

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const state = animStateRef.current;
    if (!state.dragging || state.dragPointerId !== e.pointerId) return;
    const dx = e.clientX - state.dragStartX;
    const dy = e.clientY - state.dragStartY;
    if (!state.dragMoved && Math.hypot(dx, dy) > 6) {
      state.dragMoved = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic capture error
      }
    }

    const hub = getHubClientCoords(svgRef.current);
    if (!hub) return;

    // Avoid chaotic jumps right on the exact center pixel of the emblem
    const radiusFromHub = Math.hypot(e.clientX - hub.x, e.clientY - hub.y);
    if (radiusFromHub < 8) return;

    const currentAngle = getPointerAngleDeg(e.clientX - hub.x, e.clientY - hub.y);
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

  const finishPointerDrag = (e: React.PointerEvent<SVGSVGElement>, isCancel = false) => {
    const state = animStateRef.current;
    if (!state.dragging || state.dragPointerId !== e.pointerId) return;
    state.dragging = false;
    state.dragPointerId = -1;
    setIsDragging(false);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    const downStar = state.downStarIndex;
    const downBranch = state.downBranchHref;
    state.downStarIndex = null;
    state.downBranchHref = null;

    if (isCancel) {
      state.angularVelocity = 0;
      return;
    }

    const now = performance.now();
    // If pointer stalled cleanly before release, zero out residual tiny velocity
    if (now - state.lastPointerTime > 85) {
      state.angularVelocity = 0;
    }

    state.suppressClickUntil = now + 180;

    if (state.dragMoved) {
      // Wheel coasts smoothly under angular inertia; keep active star lit & linked to nearest sector
      return;
    }

    const target = e.target as Element | null;
    const upEl =
      typeof document !== 'undefined' && (e.clientX !== 0 || e.clientY !== 0)
        ? document.elementFromPoint(e.clientX, e.clientY)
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

  const handleStep = (delta: -1 | 1) => {
    selectCategory(activeIndex + delta, true);
  };

  return (
    <div ref={rootRef} className="relative w-full">
      {/* =====================================================================
          HERO STELLAR CONSTELLATION & MITYA ARCANE STAR EMBLEM (Centerpiece)
         ===================================================================== */}
      <figure className="relative m-0 -mb-4 flex w-full flex-col items-center justify-center overflow-visible sm:-mb-6">
        <figcaption className="sr-only">{copy.ariaLabel}</figcaption>

        <div className="relative z-10 w-full max-w-[336px] sm:max-w-[408px] lg:max-w-[436px]">
          <svg
            ref={svgRef}
            viewBox="0 0 340 380"
            role="img"
            aria-label="Grade 12 Stellar Constellation Emblem"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => finishPointerDrag(e, false)}
            onPointerCancel={(e) => finishPointerDrag(e, true)}
            style={{ touchAction: 'none' }}
            className={`h-auto w-full select-none overflow-visible ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <title>SHS Exit Grade 12 Stellar Constellation</title>
            <desc>
              Interactive rotating constellation emblem with Academic, TechPro, College,
              TESDA, Careers, and Strand stars connected across the surrounding starfield.
            </desc>

            <defs>
              <radialGradient id="emblem-warm-core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F2B705" stopOpacity="0.24" />
                <stop offset="46%" stopColor="#B8741A" stopOpacity="0.11" />
                <stop offset="100%" stopColor="#2A190D" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="mitya-star-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF8EE" />
                <stop offset="48%" stopColor="#FFE27A" />
                <stop offset="100%" stopColor="#D99B00" />
              </linearGradient>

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
                <stop offset="55%" stopColor="#FFE99C" />
                <stop offset="100%" stopColor="#C9881E" />
              </linearGradient>

              <filter id="celestial-label-shadow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="1" stdDeviation="1.7" floodColor="#120904" floodOpacity="0.96" />
                <feDropShadow dx="0" dy="0" stdDeviation="0.65" floodColor="#120904" floodOpacity="0.9" />
              </filter>
            </defs>

            {/* Warm radial core glow behind the emblem */}
            <circle cx={CX} cy={CY} r="172" fill="url(#emblem-warm-core)" />

            {/* Two sweeping diagonal Mitya-style orbit ribbons + particles */}
            <g aria-hidden="true">
              {ORBIT_RIBBONS.map((rib, idx) => (
                <g key={idx}>
                  <path
                    d={rib.d}
                    fill="none"
                    stroke={rib.stroke}
                    strokeWidth="6"
                    strokeOpacity="0.09"
                    strokeLinecap="round"
                  />
                  <path
                    d={rib.d}
                    fill="none"
                    stroke={rib.stroke}
                    strokeWidth="1"
                    strokeOpacity="0.34"
                    strokeDasharray={rib.dash}
                  />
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

            {/* Off-center cropped outer edge rings (left + right asymmetry) */}
            <g aria-hidden="true">
              <g ref={cropLeftRef}>
                <circle
                  cx="-20"
                  cy="160"
                  r="110"
                  fill="none"
                  stroke="#B8741A"
                  strokeOpacity="0.38"
                  strokeWidth="1.2"
                  strokeDasharray="6 8"
                />
                <circle
                  cx="-20"
                  cy="160"
                  r="94"
                  fill="none"
                  stroke="#F2B705"
                  strokeOpacity="0.22"
                  strokeWidth="0.9"
                />
              </g>
              <g ref={cropRightRef}>
                <circle
                  cx="360"
                  cy="250"
                  r="92"
                  fill="none"
                  stroke="#FFE27A"
                  strokeOpacity="0.34"
                  strokeWidth="1.1"
                  strokeDasharray="2 6"
                />
              </g>
            </g>

            {/* 3 Small Mitya Magic Circles */}
            <g aria-hidden="true">
              {MAGIC_CIRCLES.map((mc, idx) => (
                <g key={idx}>
                  <circle
                    cx={mc.cx}
                    cy={mc.cy}
                    r={mc.r}
                    fill="none"
                    stroke={mc.stroke}
                    strokeOpacity="0.32"
                    strokeWidth="1"
                  />
                  <g
                    ref={(el) => {
                      magicInner1Refs.current[idx] = el;
                    }}
                  >
                    <circle
                      cx={mc.cx}
                      cy={mc.cy}
                      r={(mc.r * 0.72).toFixed(1)}
                      fill="none"
                      stroke="#F2B705"
                      strokeOpacity="0.48"
                      strokeWidth="0.9"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1={mc.cx - mc.r * 0.72}
                      y1={mc.cy}
                      x2={mc.cx + mc.r * 0.72}
                      y2={mc.cy}
                      stroke={mc.stroke}
                      strokeOpacity="0.28"
                      strokeWidth="0.8"
                    />
                    <line
                      x1={mc.cx}
                      y1={mc.cy - mc.r * 0.72}
                      x2={mc.cx}
                      y2={mc.cy + mc.r * 0.72}
                      stroke={mc.stroke}
                      strokeOpacity="0.28"
                      strokeWidth="0.8"
                    />
                  </g>
                  <g
                    ref={(el) => {
                      magicInner2Refs.current[idx] = el;
                    }}
                  >
                    <circle
                      cx={mc.cx}
                      cy={mc.cy}
                      r={(mc.r * 0.44).toFixed(1)}
                      fill="none"
                      stroke="#FFF4D6"
                      strokeOpacity="0.45"
                      strokeWidth="0.8"
                      strokeDasharray="2 3"
                    />
                  </g>
                  <circle cx={mc.cx} cy={mc.cy} r="2" fill="#FFF4D6" fillOpacity="0.72" />
                </g>
              ))}
            </g>

            {/* 5 Scattered Node-and-Line Glyphs */}
            <g aria-hidden="true">
              {NODE_LINK_SYMBOLS.map((sym, idx) => (
                <g
                  key={idx}
                  transform={`translate(${sym.x} ${sym.y}) rotate(${sym.angle}) scale(${sym.scale})`}
                  opacity="0.52"
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="3.2"
                    fill="none"
                    stroke="#FFE27A"
                    strokeWidth="1"
                  />
                  <line
                    x1="3.2"
                    y1="0"
                    x2={sym.len}
                    y2="0"
                    stroke="#F2B705"
                    strokeWidth="0.9"
                  />
                  <circle cx={sym.len + 2} cy="0" r="1.8" fill="#FFF4D6" />
                </g>
              ))}
            </g>

            {/* 5 Four-Point Sparkles */}
            <g aria-hidden="true">
              {SPARKLE_SPECS.map((sp, idx) => (
                <g
                  key={idx}
                  ref={(el) => {
                    sparkleRefs.current[idx] = el;
                  }}
                  transform={`translate(${sp.x} ${sp.y})`}
                >
                  <path
                    d={`M 0 ${-sp.size} L ${(sp.size * 0.24).toFixed(1)} ${(-sp.size * 0.24).toFixed(1)} L ${sp.size} 0 L ${(sp.size * 0.24).toFixed(1)} ${(sp.size * 0.24).toFixed(1)} L 0 ${sp.size} L ${(-sp.size * 0.24).toFixed(1)} ${(sp.size * 0.24).toFixed(1)} L ${-sp.size} 0 L ${(-sp.size * 0.24).toFixed(1)} ${(-sp.size * 0.24).toFixed(1)} Z`}
                    fill="#FFF4D6"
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

            {/* 3 Tilted Atomic Orbit Ellipses + 2 Opposing Orbiting Dots Each */}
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
                      rx="140"
                      ry="48"
                      fill="none"
                      stroke="#F2B705"
                      strokeWidth="1"
                      strokeOpacity="0.68"
                    />
                  </g>
                  <circle
                    ref={(el) => {
                      atomDotARefs.current[idx] = el;
                    }}
                    r="2.7"
                    fill="#FFF4D6"
                  />
                  <circle
                    ref={(el) => {
                      atomDotBRefs.current[idx] = el;
                    }}
                    r="1.9"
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

                    {/* Crisp unstroked dynamic label swapped via RAF */}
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
                      filter="url(#celestial-label-shadow)"
                      style={{
                        visibility: 'hidden',
                      }}
                    />
                  </g>
                );
              })}
            </g>

            {/* =================================================================
                SOVEREIGN SOLAR ASTROLABE & WINGED COMPASS CROWN (Unique Centerpiece)
               ================================================================= */}
            <g aria-hidden="true">
              {/* Outer graduated sextant cradle arcs (Upper crown + Lower crescent horns) */}
              <path
                d={describeArc(CX, CY, 42, -52, 52)}
                fill="none"
                stroke="#FFE27A"
                strokeWidth="1.25"
                strokeOpacity="0.72"
                strokeLinecap="round"
              />
              <path
                d={describeArc(CX, CY, 42, 128, 232)}
                fill="none"
                stroke="#F2B705"
                strokeWidth="1.25"
                strokeOpacity="0.64"
                strokeLinecap="round"
              />
              {/* 6 subtle radial astrolabe degree notches along the outer crown arcs */}
              {[-36, 0, 36, 144, 180, 216].map((deg) => {
                const rad = ((deg - 90) * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={(CX + 39.2 * Math.cos(rad)).toFixed(2)}
                    y1={(CY + 39.2 * Math.sin(rad)).toFixed(2)}
                    x2={(CX + 44.8 * Math.cos(rad)).toFixed(2)}
                    y2={(CY + 44.8 * Math.sin(rad)).toFixed(2)}
                    stroke="#FFF4D6"
                    strokeWidth={deg === 0 || deg === 180 ? '1.35' : '0.9'}
                    strokeOpacity="0.82"
                  />
                );
              })}

              {/* Precessing openwork 12-needle corona starburst behind the compass */}
              <g ref={hubMinorStarRef}>
                {[15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map((deg, idx) => {
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const innerR = 23;
                  const outerR = idx % 3 === 1 ? 37 : 29.5;
                  return (
                    <g key={deg}>
                      <line
                        x1={(CX + innerR * Math.cos(rad)).toFixed(2)}
                        y1={(CY + innerR * Math.sin(rad)).toFixed(2)}
                        x2={(CX + outerR * Math.cos(rad)).toFixed(2)}
                        y2={(CY + outerR * Math.sin(rad)).toFixed(2)}
                        stroke={idx % 3 === 1 ? '#FFE27A' : '#F2B705'}
                        strokeWidth={idx % 3 === 1 ? '1.15' : '0.75'}
                        strokeOpacity={idx % 3 === 1 ? '0.88' : '0.52'}
                        strokeLinecap="round"
                      />
                      {idx % 3 === 1 && (
                        <circle
                          cx={(CX + (outerR + 2.4) * Math.cos(rad)).toFixed(2)}
                          cy={(CY + (outerR + 2.4) * Math.sin(rad)).toFixed(2)}
                          r="1.35"
                          fill="#FFFDF9"
                          opacity="0.9"
                        />
                      )}
                    </g>
                  );
                })}
                {/* Inner pierced hex-petals filigree ring */}
                <polygon
                  points={regularHexagonPoints(CX, CY, 30.5)}
                  fill="none"
                  stroke="#FFE27A"
                  strokeWidth="0.75"
                  strokeOpacity="0.45"
                  strokeDasharray="3 2.5"
                />
              </g>

              {/* Sculpted Vertical Alidade Spear (North zenith needle + South forked swallowtail) */}
              <path
                d={`M ${CX} ${CY - 52} L ${CX + 6.5} ${CY - 22} L ${CX} ${CY - 16} L ${CX - 6.5} ${CY - 22} Z`}
                fill="url(#astrolabe-needle-ivory)"
                stroke="#8A5300"
                strokeWidth="0.9"
              />
              {/* Hollow jewel cutout on north zenith spire */}
              <polygon
                points={`${CX},${CY - 38} ${CX + 2.2},${CY - 30} ${CX},${CY - 24} ${CX - 2.2},${CY - 30}`}
                fill="#1E1007"
                stroke="#FFE27A"
                strokeWidth="0.6"
              />
              {/* South nadir counterweight spear */}
              <path
                d={`M ${CX} ${CY + 51} L ${CX + 5.8} ${CY + 24} L ${CX} ${CY + 29} L ${CX - 5.8} ${CY + 24} Z`}
                fill="url(#mitya-spire-shade)"
                stroke="#8A5300"
                strokeWidth="0.9"
              />

              {/* Sculpted Horizontal Astrolabe Sighting Wings (East & West pierced chevrons) */}
              <path
                d={`M ${CX + 48} ${CY} L ${CX + 24} ${CY - 5.4} L ${CX + 28.5} ${CY} L ${CX + 24} ${CY + 5.4} Z`}
                fill="url(#astrolabe-needle-ivory)"
                stroke="#8A5300"
                strokeWidth="0.85"
              />
              <path
                d={`M ${CX - 48} ${CY} L ${CX - 24} ${CY - 5.4} L ${CX - 28.5} ${CY} L ${CX - 24} ${CY + 5.4} Z`}
                fill="url(#astrolabe-needle-ivory)"
                stroke="#8A5300"
                strokeWidth="0.85"
              />

              {/* Twin Delicate Gold Hairline Filigree Brackets Framing the Dial */}
              <path
                d={`M ${CX - 24} ${CY - 13} Q ${CX} ${CY - 29} ${CX + 24} ${CY - 13}`}
                fill="none"
                stroke="#FFF4D6"
                strokeWidth="0.9"
                strokeOpacity="0.65"
              />
              <path
                d={`M ${CX - 24} ${CY + 13} Q ${CX} ${CY + 29} ${CX + 24} ${CY + 13}`}
                fill="none"
                stroke="#F2B705"
                strokeWidth="0.9"
                strokeOpacity="0.65"
              />

              {/* Dark Espresso-Obsidian Astrolabe Core Medallion */}
              <circle
                cx={CX}
                cy={CY}
                r="23"
                fill="url(#astrolabe-dial-core)"
                stroke="#D99B00"
                strokeWidth="1.5"
              />
              <circle
                cx={CX}
                cy={CY}
                r="19.6"
                fill="none"
                stroke="#FFE27A"
                strokeOpacity="0.48"
                strokeWidth="0.8"
                strokeDasharray="1.8 2.6"
              />

              {/* Fine engraved diamond side pointers inside the dial */}
              <line
                x1={CX - 17}
                y1={CY + 6.5}
                x2={CX - 11}
                y2={CY + 6.5}
                stroke="#F2B705"
                strokeOpacity="0.72"
                strokeWidth="0.85"
              />
              <line
                x1={CX + 11}
                y1={CY + 6.5}
                x2={CX + 17}
                y2={CY + 6.5}
                stroke="#F2B705"
                strokeOpacity="0.72"
                strokeWidth="0.85"
              />

              <text
                x={CX}
                y={CY - 4.5}
                textAnchor="middle"
                fill="#FFE27A"
                fontSize="6.5"
                fontFamily="var(--font-display)"
                fontWeight="700"
                letterSpacing="1.8"
              >
                GRADE
              </text>
              <text
                x={CX}
                y={CY + 12.5}
                textAnchor="middle"
                fill="#FFFDF9"
                fontSize="16"
                fontFamily="var(--font-display)"
                fontWeight="800"
                letterSpacing="0.02em"
              >
                12
              </text>
            </g>

            {/* =================================================================
                SIX INTERACTIVE MAIN STARS (Clickable + Keyboard Accessible)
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
                  {/* Large reliable pointer hit target (r=28, pointerEvents="all") */}
                  <circle cx="0" cy="0" r="28" fill="#000" fillOpacity="0" pointerEvents="all" />

                  {/* Soft gold radial aura */}
                  <circle
                    ref={(el) => {
                      starGlowRefs.current[idx] = el;
                    }}
                    cx="0"
                    cy="0"
                    r="11"
                    fill="#F2B705"
                    fillOpacity="0.2"
                  />

                  {/* Active dashed rotating halo */}
                  <circle
                    ref={(el) => {
                      starHaloRefs.current[idx] = el;
                    }}
                    cx="0"
                    cy="0"
                    r="23"
                    fill="none"
                    stroke="#FFE27A"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    opacity={idx === 0 ? '0.92' : '0'}
                  />

                  {/* Sculpted Faceted 4-Point Celestial Star Jewel */}
                  <g
                    ref={(el) => {
                      starCrestRefs.current[idx] = el;
                    }}
                    transform={idx === 0 ? 'scale(1.36)' : 'scale(0.74)'}
                  >
                    {/* Tiny diagonal secondary cross glint */}
                    <path
                      d="M -5.5 -5.5 L 0 -1.8 L 5.5 -5.5 L 1.8 0 L 5.5 5.5 L 0 1.8 L -5.5 5.5 L -1.8 0 Z"
                      fill="#FFE27A"
                      fillOpacity="0.65"
                    />
                    {/* Main 4-point concave crystal */}
                    <path
                      d="M 0 -11 Q 2.4 -2.4 11 0 Q 2.4 2.4 0 11 Q -2.4 2.4 -11 0 Q -2.4 -2.4 0 -11 Z"
                      fill="#FFF4D6"
                      stroke="#F2B705"
                      strokeWidth="1.15"
                    />
                    {/* Right/lower faceted crystal shading */}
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
                    {/* Luminous core diamond glint */}
                    <circle cx="0" cy="0" r="2.2" fill="#FFFDF9" />
                  </g>

                  {/* Crisp unstroked editorial display label with soft optical drop shadow */}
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
                    filter="url(#celestial-label-shadow)"
                    pointerEvents="all"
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
          FOREGROUND HERO HEADLINE & "PICK YOUR CURRICULUM" (Agreed Order!)
         ===================================================================== */}
      {children && <div className="relative z-20 w-full">{children}</div>}

      {/* =====================================================================
          SYNCED CATEGORY CARD (Two-way bound with the 6-Star Constellation!)
         ===================================================================== */}
      <div className="relative z-20 mx-auto mt-4 w-full max-w-xl">
        <div className="rounded-[22px] border border-[#F2B705]/40 bg-[#FFF8EE] px-4 py-3 text-left text-[#3B2616] shadow-[0_14px_30px_-14px_rgba(13,8,5,0.55)] sm:px-5 sm:py-3.5">
          {/* Card Header Strip with synced active category name on the right */}
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[#3B2616]/10 pb-1.5">
            <span className="font-sans text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A5300]">
              {copy.careerTitle}
            </span>
            <span
              data-testid="active-constellation-category"
              className="font-display text-xs font-extrabold text-[#3B2616] transition-opacity duration-200"
            >
              {activeStation.shortLabel}
            </span>
          </div>

          {/* Smooth Crossfade / Slight Slide Content Area */}
          <div className="h-[58px] overflow-hidden sm:h-[54px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeStation.id}
                initial={reduceMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                className="flex h-full items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F2B705] text-[#2A190D]">
                      <ActiveIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <h2 className="truncate font-display text-sm font-extrabold text-[#2A190D] sm:text-base">
                      {activeStation.title}
                    </h2>
                  </div>
                  <p className="mt-1 truncate text-[11px] font-medium text-[#5C4738] sm:text-xs">
                    {activeStation.summary}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <span className="block font-display text-xl font-extrabold leading-none text-[#3B2616] sm:text-2xl">
                    <CountUp value={activeStation.count} />
                  </span>
                  <span className="mt-0.5 block text-[10px] font-bold text-[#8A5300] whitespace-nowrap">
                    {activeStation.unit}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 6 Synchronized Category Chips + Previous/Next Controls */}
          <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-[#3B2616]/10 pt-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Constellation categories">
              {stations.map((st, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectCategory(idx, true)}
                    className={`rounded-lg border px-2 py-1 text-[10px] font-medium transition-all duration-200 ease-out sm:text-[11px] ${
                      active
                        ? 'border-[#3B2616] bg-[#3B2616] text-[#FFF8EE] shadow-xs'
                        : 'border-[#3B2616]/30 bg-transparent text-[#3B2616] hover:border-[#3B2616]/65 hover:bg-[#3B2616]/[0.06]'
                    }`}
                  >
                    {st.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous pathway category"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#3B2616]/25 bg-transparent text-[#3B2616] transition-colors duration-200 hover:border-[#B8741A] hover:bg-[#3B2616]/5"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next pathway category"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#B8741A] bg-[#F2B705] text-[#2A190D] transition-colors duration-200 hover:bg-[#FFE27A]"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
