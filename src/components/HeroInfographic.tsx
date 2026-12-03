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
  { label: 'STEM', x: '8%', y: '18%' },
  { label: 'ABM', x: '88%', y: '16%' },
  { label: 'HUMSS', x: '5%', y: '62%' },
  { label: 'ICT & Trades', x: '86%', y: '56%' },
  { label: 'Bataan SUCs', x: '16%', y: '86%' },
  { label: 'NC II / III', x: '80%', y: '84%' },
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
            : 'Accredited National Certificate II & III programs near Dinalupihan.',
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

        {/* Expansive Outer Celestial Field & Orbiting Pathway Fragments */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[330px] w-[360px] -translate-x-1/2 -translate-y-[43%] sm:h-[400px] sm:w-[640px]"
        >
          {/* Ambient radial golden-brown glow */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 48%, rgba(244, 180, 0, 0.24) 0%, rgba(138, 83, 0, 0.1) 48%, transparent 76%)',
            }}
          />

          {/* Wide multi-arc astrolabe SVG that extends outward & sinks downward */}
          <svg viewBox="0 0 640 400" className="h-full w-full opacity-75">
            <g stroke="#F4B400" fill="none">
              <circle cx="320" cy="185" r="176" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="4 8" />
              <circle cx="320" cy="185" r="146" strokeOpacity="0.22" strokeWidth="1" />
              <ellipse cx="320" cy="185" rx="260" ry="118" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="6 6" />
              <ellipse cx="320" cy="185" rx="220" ry="145" strokeOpacity="0.12" strokeWidth="1" transform="rotate(-14 320 185)" />
              <ellipse cx="320" cy="185" rx="220" ry="145" strokeOpacity="0.12" strokeWidth="1" transform="rotate(14 320 185)" />
              {/* Compass Rose Crosshairs */}
              <line x1="60" y1="185" x2="580" y2="185" strokeOpacity="0.14" strokeDasharray="3 6" />
              <line x1="320" y1="12" x2="320" y2="380" strokeOpacity="0.14" strokeDasharray="3 6" />
              <line x1="160" y1="45" x2="480" y2="325" strokeOpacity="0.1" />
              <line x1="480" y1="45" x2="160" y2="325" strokeOpacity="0.1" />
            </g>
            {/* Cardinal & Star Coordinate Nodes */}
            {[
              [145, 92],
              [496, 88],
              [106, 232],
              [536, 224],
              [208, 326],
              [432, 328],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={idx % 2 === 0 ? 3.2 : 2.4}
                fill="#F4B400"
                fillOpacity="0.55"
              />
            ))}
          </svg>

          {/* Floating Pathway Micro-Tokens scattered in outer space */}
          {AMBIENT_ORBIT_NODES.map((node, idx) => (
            <motion.span
              key={node.label}
              style={{ left: node.x, top: node.y }}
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

        {/* Core Kinetic Compass Dial */}
        <div className="relative z-10 flex h-[212px] w-[212px] items-center justify-center sm:h-[246px] sm:w-[246px]">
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

          {/* Center MMDBCSI Seal */}
          <div className="relative z-10 flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#F4B400] bg-[#FAF4E8] text-[#231710] shadow-[0_0_26px_rgba(244,180,0,0.48)] sm:h-[72px] sm:w-[72px]">
            <GraduationCap className="h-5 w-5 text-[#5C3A21] sm:h-6 sm:w-6" aria-hidden="true" />
            <span className="mt-0.5 font-display text-[9px] font-extrabold tracking-wider uppercase text-[#5C3A21]">
              Grade 12
            </span>
          </div>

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
