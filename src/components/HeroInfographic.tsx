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
  GraduationCap,
  Landmark,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getAllPrograms } from '../utils/directory';
import { TESDA_PROGRAMS } from '../data/tesda';
import { SPRING } from '../utils/motion';
import { ZoltraakMagicCircle } from './FandomMotifs';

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
      duration: 0.45,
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

interface CompassStation {
  id: 'academic' | 'techpro' | 'college' | 'tesda' | 'careers';
  shortLabel: string;
  title: string;
  bearing: string;
  angleDeg: number;
  count: number;
  unit: string;
  summary: string;
  Icon: LucideIcon;
}

const AMBIENT_ORBIT_NODES = [
  { label: 'STEM', x: '11%', y: '14%' },
  { label: 'ABM', x: '89%', y: '14%' },
  { label: 'HUMSS', x: '4%', y: '38%' },
  { label: 'ICT & Trades', x: '94%', y: '38%' },
  { label: 'Bataan SUCs', x: '12%', y: '60%' },
  { label: 'NC II / III', x: '88%', y: '60%' },
] as const;

export function HeroInfographic({ children }: { children?: ReactNode }) {
  const { t, lang } = useLanguage();
  const copy = t.home.infographic;
  const reduceMotion = useReducedMotion();
  const courseProfileCount = getAllPrograms().length;
  const tesdaQualificationCount = TESDA_PROGRAMS.length;

  const stations: CompassStation[] = useMemo(
    () => [
      {
        id: 'academic',
        shortLabel: 'Academic',
        title: 'Academic Track',
        bearing: '000° N',
        angleDeg: 0,
        count: 5,
        unit: lang === 'fil' ? 'Elective Clusters' : 'Elective Clusters',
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
        bearing: '072° ENE',
        angleDeg: 72,
        count: 10,
        unit: lang === 'fil' ? 'Elective Clusters' : 'Elective Clusters',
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
        bearing: '144° SE',
        angleDeg: 144,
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
        bearing: '216° SW',
        angleDeg: 216,
        count: tesdaQualificationCount,
        unit: lang === 'fil' ? 'Mga Kwalipikasyon' : 'Qualifications',
        summary:
          lang === 'fil'
            ? 'Akreditadong NC II & III sa mga training center malapit sa atin.'
            : 'TESDA National Certificate II & III programs across Bataan and Pampanga.',
        Icon: GraduationCap,
      },
      {
        id: 'careers',
        shortLabel: 'Careers',
        title: copy.careerTitle,
        bearing: '288° WNW',
        angleDeg: 288,
        count: careerPathCount,
        unit: lang === 'fil' ? 'Landas sa Trabaho' : 'Career Horizons',
        summary:
          lang === 'fil'
            ? 'Mga posibleng trabaho at tinatayang pamasahe sa araw-araw.'
            : 'Post-SHS career horizons paired with daily commute & fare plans.',
        Icon: Briefcase,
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
  const [needleAngle, setNeedleAngle] = useState(0);
  const [userLocked, setUserLocked] = useState(false);
  const [sealSpinCount, setSealSpinCount] = useState(0);

  const rotateNeedleToIndex = (targetIndex: number) => {
    const targetDeg = stations[targetIndex].angleDeg;
    setNeedleAngle((current) => {
      const normalizedCurrent = ((current % 360) + 360) % 360;
      const shortestDelta = ((targetDeg - normalizedCurrent + 540) % 360) - 180;
      return current + shortestDelta;
    });
    setActiveIndex(targetIndex);
  };

  useEffect(() => {
    if (reduceMotion || userLocked) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % stations.length;
        const targetDeg = stations[next].angleDeg;
        setNeedleAngle((current) => {
          const normalizedCurrent = ((current % 360) + 360) % 360;
          const shortestDelta = ((targetDeg - normalizedCurrent + 540) % 360) - 180;
          return current + shortestDelta;
        });
        return next;
      });
    }, 4800);
    return () => window.clearInterval(timer);
  }, [reduceMotion, userLocked, stations]);

  const activeStation = stations[activeIndex];
  const ActiveIcon = activeStation.Icon;

  const handleSelectStation = (index: number) => {
    setUserLocked(true);
    rotateNeedleToIndex(index);
  };

  const handleStep = (delta: -1 | 1) => {
    setUserLocked(true);
    const next = (activeIndex + delta + stations.length) % stations.length;
    rotateNeedleToIndex(next);
  };

  return (
    <div className="relative w-full">
      {/* =====================================================================
          OPEN, UNBOXED COMPLEX ASTROLABE COMPASS STAGE
          (Bleeds freely onto the brown grid background & sinks gently under
           the main title + Pick Your Curriculum buttons below!)
         ===================================================================== */}
      <figure className="relative m-0 -mb-12 flex w-full flex-col items-center justify-center overflow-visible pt-1 sm:-mb-14">
        <figcaption className="sr-only">{copy.ariaLabel}</figcaption>

        {/* Core Kinetic Compass Dial (Outer Celestial Field + Zoltraak Circle locked to dial center) */}
        <div className="relative z-10 flex h-[212px] w-[212px] items-center justify-center sm:h-[246px] sm:w-[246px]">
          {/* Expansive Outer Celestial Field & Architectural Linework Extending Past Viewport Edges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[480px] w-[1560px] -translate-x-1/2 -translate-y-1/2 sm:h-[620px] sm:w-[2240px]"
          >
            {/* Ambient radial golden-brown glow */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 36% 48% at 50% 50%, rgba(244, 180, 0, 0.24) 0%, rgba(138, 83, 0, 0.1) 46%, transparent 74%)',
              }}
            />

            {/* Full-span architectural astrolabe linework extending beyond screen edges (2240 x 620 centered at 1120, 310) */}
            <svg viewBox="0 0 2240 620" className="h-full w-full">
              <g stroke="#F4B400" fill="none">
                {/* Sweeping horizon baselines & parallel drafting rules */}
                <line x1="0" y1="310" x2="2240" y2="310" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="5 9" />
                <line x1="80" y1="292" x2="2160" y2="292" strokeOpacity="0.08" strokeWidth="0.9" />
                <line x1="80" y1="328" x2="2160" y2="328" strokeOpacity="0.08" strokeWidth="0.9" />
                <line x1="1120" y1="8" x2="1120" y2="612" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="4 8" />

                {/* Extended diagonal sightlines & triangulated perspective rays */}
                <line x1="120" y1="30" x2="2120" y2="590" strokeOpacity="0.1" strokeWidth="1" />
                <line x1="2120" y1="30" x2="120" y2="590" strokeOpacity="0.1" strokeWidth="1" />
                <line x1="0" y1="140" x2="2240" y2="480" strokeOpacity="0.075" strokeWidth="0.9" strokeDasharray="8 10" />
                <line x1="2240" y1="140" x2="0" y2="480" strokeOpacity="0.075" strokeWidth="0.9" strokeDasharray="8 10" />

                {/* Wide sweeping elliptical orbits extending far outside screen */}
                <ellipse cx="1120" cy="310" rx="1020" ry="228" strokeOpacity="0.15" strokeWidth="1.1" strokeDasharray="10 8" />
                <ellipse cx="1120" cy="310" rx="820" ry="205" strokeOpacity="0.18" strokeWidth="1" />
                <ellipse cx="1120" cy="310" rx="620" ry="188" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="4 7" />
                <ellipse cx="1120" cy="310" rx="920" ry="160" strokeOpacity="0.12" strokeWidth="1" transform="rotate(-9 1120 310)" />
                <ellipse cx="1120" cy="310" rx="920" ry="160" strokeOpacity="0.12" strokeWidth="1" transform="rotate(9 1120 310)" />
                <ellipse cx="1120" cy="310" rx="520" ry="260" strokeOpacity="0.11" strokeWidth="1" transform="rotate(-18 1120 310)" />
                <ellipse cx="1120" cy="310" rx="520" ry="260" strokeOpacity="0.11" strokeWidth="1" transform="rotate(18 1120 310)" />

                {/* Concentric outer celestial circles & degree halos */}
                <circle cx="1120" cy="310" r="275" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="2 9" />
                <circle cx="1120" cy="310" r="226" strokeOpacity="0.2" strokeWidth="1" />
                <circle cx="1120" cy="310" r="184" strokeOpacity="0.22" strokeWidth="1.1" strokeDasharray="5 6" />
                <circle cx="1120" cy="310" r="150" strokeOpacity="0.24" strokeWidth="1" />

                {/* Architectural bracket arcs & side reticles */}
                <path d="M500 185 A270 270 0 0 0 500 435" strokeOpacity="0.24" strokeWidth="1.2" />
                <path d="M1740 185 A270 270 0 0 1 1740 435" strokeOpacity="0.24" strokeWidth="1.2" />
                <path d="M680 120 Q880 190 940 310 Q880 430 680 500" strokeOpacity="0.14" strokeWidth="1" />
                <path d="M1560 120 Q1360 190 1300 310 Q1360 430 1560 500" strokeOpacity="0.14" strokeWidth="1" />

                {/* Delicate orbital node diamonds along outer wings */}
                <polygon points="730,310 736,304 742,310 736,316" fill="#F4B400" fillOpacity="0.28" strokeOpacity="0.45" />
                <polygon points="1510,310 1504,304 1498,310 1504,316" fill="#F4B400" fillOpacity="0.28" strokeOpacity="0.45" />
                <circle cx="570" cy="310" r="4" strokeOpacity="0.34" />
                <circle cx="1670" cy="310" r="4" strokeOpacity="0.34" />
                <circle cx="845" cy="148" r="3" fill="#F4B400" fillOpacity="0.3" />
                <circle cx="1395" cy="148" r="3" fill="#F4B400" fillOpacity="0.3" />
                <circle cx="845" cy="472" r="3" fill="#F4B400" fillOpacity="0.25" />
                <circle cx="1395" cy="472" r="3" fill="#F4B400" fillOpacity="0.25" />
              </g>
            </svg>

            {/* Slow counter-rotating outer architectural astrolabe sweep */}
            <motion.svg
              viewBox="0 0 2240 620"
              style={{ transformOrigin: '50% 50%' }}
              initial={{ rotate: 0 }}
              animate={reduceMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 160, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <g stroke="#F4B400" fill="none">
                <circle cx="1120" cy="310" r="355" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="1 12" />
                <circle cx="1120" cy="310" r="440" strokeOpacity="0.09" strokeWidth="1" strokeDasharray="16 24" />
                <polygon points="1120,42 1352,444 888,444" strokeOpacity="0.08" strokeWidth="1" />
                <polygon points="1120,578 1352,176 888,176" strokeOpacity="0.08" strokeWidth="1" />
              </g>
            </motion.svg>
          </div>

          {/* Floating Pathway Micro-Tokens framed inside desktop viewport */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[330px] w-[360px] -translate-x-1/2 -translate-y-1/2 sm:h-[400px] sm:w-[660px]"
          >
            {AMBIENT_ORBIT_NODES.map((node, idx) => (
              <motion.span
                key={node.label}
                style={{ left: node.x, top: node.y }}
                initial={{ y: 0 }}
                animate={
                  reduceMotion
                    ? undefined
                    : { y: [0, idx % 2 === 0 ? -4 : 4, 0] }
                }
                transition={{
                  duration: 3.4 + idx * 0.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="hidden sm:inline-block absolute -translate-x-1/2 -translate-y-1/2 rounded-md border border-[#F4B400]/25 bg-[#231710]/65 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-[#FDE68A]/75"
              >
                {node.label}
              </motion.span>
            ))}
          </div>

          {/* Exact Zoltraak Sacred Circle centered dead-on behind the rotating compass dial (3 concentric animated layers) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[242px] w-[242px] -translate-x-1/2 -translate-y-1/2 opacity-75 sm:h-[282px] sm:w-[282px]"
          >
            <ZoltraakMagicCircle className="h-full w-full drop-shadow-[0_0_16px_rgba(244,180,0,0.34)]" />
          </div>

          {/* Base Degree Ring & Compass Crosshairs */}
          <svg
            viewBox="0 0 280 280"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <circle
              cx="140"
              cy="140"
              r="116"
              fill="rgba(35, 23, 16, 0.42)"
              stroke="#FAF4E8"
              strokeOpacity="0.28"
              strokeWidth="1.2"
            />
            <circle
              cx="140"
              cy="140"
              r="88"
              fill="none"
              stroke="#F4B400"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            {/* Cardinal Labels N / E / S / W */}
            <text x="140" y="18" textAnchor="middle" fill="#F4B400" fillOpacity="0.7" fontSize="9" fontWeight="700">
              N · 0°
            </text>
            <text x="266" y="143" textAnchor="end" fill="#FAF4E8" fillOpacity="0.55" fontSize="9" fontWeight="700">
              E
            </text>
            <text x="14" y="143" textAnchor="start" fill="#FAF4E8" fillOpacity="0.55" fontSize="9" fontWeight="700">
              W
            </text>
          </svg>

          {/* Layer 1: Outer Clockwise Brass Degree Ring */}
          <motion.div
            aria-hidden="true"
            style={{ transformOrigin: '50% 50%' }}
            initial={{ rotate: 0 }}
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute inset-0"
          >
            <svg viewBox="0 0 280 280" className="h-full w-full">
              <circle
                cx="140"
                cy="140"
                r="128"
                fill="none"
                stroke="#F4B400"
                strokeOpacity="0.5"
                strokeWidth="1.4"
                strokeDasharray="2 7"
              />
              <polygon
                points="140,16 144,24 136,24"
                fill="#F4B400"
                fillOpacity="0.7"
              />
              <polygon
                points="140,264 144,256 136,256"
                fill="#F4B400"
                fillOpacity="0.7"
              />
            </svg>
          </motion.div>

          {/* Layer 2: Inner Counter-Clockwise Astrolabe Star */}
          <motion.div
            aria-hidden="true"
            style={{ transformOrigin: '50% 50%' }}
            initial={{ rotate: 0 }}
            animate={reduceMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute inset-0"
          >
            <svg viewBox="0 0 280 280" className="h-full w-full">
              <circle
                cx="140"
                cy="140"
                r="70"
                fill="none"
                stroke="#F4B400"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeDasharray="9 5"
              />
              <polygon
                points="140,68 202,176 78,176"
                fill="none"
                stroke="#F4B400"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <polygon
                points="140,212 202,104 78,104"
                fill="none"
                stroke="#FAF4E8"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
            </svg>
          </motion.div>

          {/* Layer 3: Shortest-Path Magnetic Golden Needle */}
          <motion.div
            aria-hidden="true"
            style={{ transformOrigin: '50% 50%' }}
            animate={{ rotate: needleAngle }}
            transition={SPRING.snappy}
            className="pointer-events-none absolute inset-0"
          >
            <svg viewBox="0 0 280 280" className="h-full w-full">
              <polygon
                points="140,38 147,140 133,140"
                fill="#F4B400"
                fillOpacity="0.96"
              />
              <polygon
                points="140,194 144,140 136,140"
                fill="#FAF4E8"
                fillOpacity="0.52"
              />
            </svg>
          </motion.div>

          {/* Center MMDBCSI Seal (tapping triggers subtle silent spin + star shimmer) */}
          <motion.button
            type="button"
            onClick={() => setSealSpinCount((c) => c + 1)}
            whileTap={{ scale: 0.92 }}
            animate={
              reduceMotion
                ? undefined
                : { rotate: sealSpinCount * 360 }
            }
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Grade 12 pathway seal"
            className="relative z-10 flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#F4B400] bg-[#FAF4E8] text-[#231710] shadow-[0_0_26px_rgba(244,180,0,0.48)] transition-shadow hover:shadow-[0_0_32px_rgba(56,189,248,0.45),0_0_24px_rgba(244,180,0,0.55)] sm:h-[72px] sm:w-[72px]"
          >
            {sealSpinCount > 0 && !reduceMotion && (
              <motion.span
                key={sealSpinCount}
                aria-hidden="true"
                initial={{ scale: 0.85, opacity: 0.85 }}
                animate={{ scale: 1.55, opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#38BDF8]"
              />
            )}
            <GraduationCap className="h-5 w-5 text-[#5C3A21] sm:h-6 sm:w-6" aria-hidden="true" />
            <span className="mt-0.5 font-display text-[9px] font-extrabold tracking-wider uppercase text-[#5C3A21]">
              Grade 12
            </span>
          </motion.button>

          {/* 5 Radial Orbital Beacon Buttons */}
          {stations.map((station, idx) => {
            const isSelected = idx === activeIndex;
            const StationIcon = station.Icon;
            const rad = ((station.angleDeg - 90) * Math.PI) / 180;
            const radiusPercent = 41.5;
            const leftPct = 50 + radiusPercent * Math.cos(rad);
            const topPct = 50 + radiusPercent * Math.sin(rad);

            return (
              <div
                key={station.id}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-20"
              >
                <button
                  type="button"
                  onClick={() => handleSelectStation(idx)}
                  aria-label={`Inspect ${station.title}`}
                  aria-pressed={isSelected}
                  className={`flex items-center gap-1 rounded-xl border px-2 py-1 text-center transition-colors sm:px-2.5 sm:py-1.5 ${
                    isSelected
                      ? 'border-[#3A2312] bg-[#F4B400] text-[#231710] shadow-[0_3px_0_#966A00,0_8px_18px_rgba(244,180,0,0.5)]'
                      : 'border-[#F4B400]/50 bg-[#2E1C10] text-[#FAF4E8] hover:border-[#F4B400] hover:bg-[#4A2E1A]'
                  }`}
                >
                  <StationIcon
                    className={`h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5 ${
                      isSelected ? 'text-[#231710]' : 'text-[#F4B400]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-display text-[10px] font-extrabold leading-none whitespace-nowrap">
                    {station.shortLabel}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Subtle spacing so lower astrolabe arcs sink gently behind the headline & buttons */}
        <div aria-hidden="true" className="pointer-events-none h-7 w-full" />
      </figure>

      {/* =====================================================================
          FOREGROUND HERO HEADLINE & "PICK YOUR CURRICULUM" (Sits above fold!)
         ===================================================================== */}
      {children && (
        <div className="relative z-20 w-full">{children}</div>
      )}

      {/* =====================================================================
          SHRUNKEN, COMPACT & STATIONARY COMPASS BRIEFING DOCK
          (Moved neatly below Pick Your Curriculum buttons so primary choices
           always appear immediately on startup without scrolling!)
         ===================================================================== */}
      <div className="relative z-20 mx-auto mt-4 w-full max-w-xl">
        <div className="rounded-[20px] border border-[#F4B400]/35 bg-[#FFFDF9] px-3.5 py-2.5 text-left text-[#231710] shadow-[0_14px_30px_-14px_rgba(20,10,4,0.45)] sm:px-4 sm:py-3">
          {/* Locked Fixed-Height Readout Slot */}
          <div className="h-[58px] overflow-hidden sm:h-[54px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeStation.id}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex h-full items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F4B400] text-[#231710]">
                      <ActiveIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <h2 className="truncate font-display text-sm font-extrabold text-[#231710] sm:text-base">
                      {activeStation.title}
                    </h2>
                    <span className="hidden sm:inline font-mono text-[10px] font-bold text-[#8A5300]">
                      {activeStation.bearing}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[11px] font-medium text-[#5C4738] sm:text-xs">
                    {activeStation.summary}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <span className="block font-display text-xl font-extrabold leading-none text-[#5C3A21] sm:text-2xl">
                    <CountUp value={activeStation.count} />
                  </span>
                  <span className="mt-0.5 block text-[10px] font-bold text-[#8A5300] whitespace-nowrap">
                    {activeStation.unit}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Stationary Bottom Station Switcher Bar */}
          <div className="mt-2 flex items-center justify-between gap-1.5 border-t border-[#5C3A21]/10 pt-2">
            <div className="flex flex-wrap items-center gap-1">
              {stations.map((st, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleSelectStation(idx)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-bold transition-colors sm:text-[11px] ${
                      active
                        ? 'bg-[#5C3A21] text-[#FFFDF9]'
                        : 'bg-[#FAF4E8] text-[#5C3A21] hover:bg-[#FEF7E0]'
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
                aria-label="Previous pathway station"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#5C3A21]/20 bg-[#FAF4E8] text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-[#FEF7E0]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next pathway station"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#B88200] bg-[#F4B400] text-[#231710] transition-colors hover:bg-[#FFC21A]"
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
