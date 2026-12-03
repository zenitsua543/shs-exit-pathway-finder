import { useEffect, useRef } from 'react';
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react';
import { Briefcase, GraduationCap, Landmark, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getAllPrograms } from '../utils/directory';
import { TESDA_PROGRAMS } from '../data/tesda';
import { SPRING } from '../utils/motion';

/**
 * SHS Exit pathway map: the two strengthened SHS tracks converge on the
 * learner, who can explore college courses, TESDA, and commute planning.
 * crisp, translatable, and never depends on an image download.
 */

const careerPathCount = new Set(
  TESDA_PROGRAMS.flatMap((program) => program.careerPaths),
).size;

const VIEW_W = 600;
const VIEW_H = 40;

const columnCenters = (count: number) =>
  Array.from({ length: count }, (_, i) => ((i + 0.5) / count) * VIEW_W);

function FlowLines({
  paths,
  delay,
  highlightIndex,
}: {
  paths: string[];
  delay: number;
  highlightIndex?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className="block h-7 w-full sm:h-9"
    >
      {paths.map((d, i) => {
        const highlighted = highlightIndex === undefined || highlightIndex === i;
        return (
          <motion.path
            key={d}
            d={d}
            stroke={highlighted ? '#D99B00' : '#5C3A21'}
            strokeOpacity={highlighted ? 0.9 : 0.22}
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: delay + i * 0.05 }}
          />
        );
      })}
    </svg>
  );
}

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduceMotion = useReducedMotion();

  // Writes straight to the DOM so the count-up never re-renders React per frame.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!inView || reduceMotion) {
      node.textContent = `${reduceMotion ? value : 0}${suffix}`;
      return;
    }
    const controls = animate(0, value, {
      duration: 1,
      delay: 0.5,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        node.textContent = `${Math.round(latest)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value, suffix]);

  return (
    <span ref={ref} className="tabular-nums">
      {reduceMotion ? value : 0}
      {suffix}
    </span>
  );
}

interface Destination {
  key: string;
  Icon: LucideIcon;
  title: string;
  sub: string;
  value: number;
  suffix?: string;
  tile: string;
  iconColor: string;
}

export function HeroInfographic() {
  const { t } = useLanguage();
  const copy = t.home.infographic;
  const tracks = [{ id: 'academic', code: 'ACADEMIC' }, { id: 'techpro', code: 'TECHPRO' }];
  const courseProfileCount = getAllPrograms().length;
  const tesdaQualificationCount = TESDA_PROGRAMS.length;
  const reduceMotion = useReducedMotion();

  const destinations: Destination[] = [
    {
      key: 'college',
      Icon: Landmark,
      title: copy.collegeTitle,
      sub: copy.collegeSub.replace(/\b(?:90|96|98|99|106|114)\b/g, String(courseProfileCount)),
      value: courseProfileCount,
      tile: 'bg-[#5C3A21]',
      iconColor: 'text-[#F4B400]',
    },
    {
      key: 'tesda',
      Icon: Wrench,
      title: copy.tesdaTitle,
      sub: copy.tesdaSub,
      value: tesdaQualificationCount,
      tile: 'bg-[#F4B400]',
      iconColor: 'text-[#231710]',
    },
    {
      key: 'careers',
      Icon: Briefcase,
      title: copy.careerTitle,
      sub: copy.careerSub,
      value: careerPathCount,
      tile: 'bg-[#8A5300]',
      iconColor: 'text-[#FFFDF9]',
    },
  ];

  const hubX = VIEW_W / 2;
  const convergePaths = columnCenters(tracks.length).map(
    (x) => `M${x} 0 C${x} 24 ${hubX} 16 ${hubX} ${VIEW_H}`,
  );
  const divergePaths = columnCenters(destinations.length).map(
    (x) => `M${hubX} 0 C${hubX} 24 ${x} 16 ${x} ${VIEW_H}`,
  );

  const enter = (delay: number, y = 10) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y, scale: 0.94 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: {
            ...SPRING.smooth,
            delay,
            opacity: { duration: 0.25, delay },
          },
        };

  return (
    <figure
      className="relative m-0 w-full overflow-hidden px-2 pt-3 pb-3 sm:px-6 sm:pt-4 sm:pb-5"
    >
      <figcaption className="sr-only">{copy.ariaLabel}</figcaption>

      <div className="mb-2.5 hidden justify-center lg:flex">
        <span className="rounded-full bg-[#FFFDF9]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#8A5300] ring-1 ring-[#5C3A21]/10">
          {copy.badge}
        </span>
      </div>

      <div className="mx-auto w-full max-w-xl lg:max-w-2xl">
        {/* Row 1 · The two strengthened SHS tracks */}
        <ul className="grid grid-cols-2 gap-2" aria-label={copy.tracksLabel}>
          {tracks.map((track, i) => (
            <motion.li
              key={track.id}
              className="px-[3px] sm:px-1.5"
              {...enter(0.04 * i, -10)}
            >
              <span
                className={`flex h-8 w-full items-center justify-center rounded-lg px-2 text-[10px] font-bold tracking-wide sm:h-9 sm:text-xs ${
                  i % 2 === 0
                    ? 'bg-[#FFFDF9] text-[#5C3A21] ring-1 ring-[#5C3A21]/15'
                    : 'bg-[#5C3A21] text-[#FDF6EC]'
                }`}
              >
                {track.code}
              </span>
            </motion.li>
          ))}
        </ul>

        <FlowLines paths={convergePaths} delay={0.15} />

        {/* Row 2 · SHS Graduate hub */}
        <div className="relative flex justify-center">
          <motion.div
            className="relative"
            initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...SPRING.bouncy, delay: 0.35 }}
          >
            <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#5C3A21] shadow-[0_8px_18px_-8px_rgba(92,58,33,0.55)] ring-4 ring-[#F4B400]/25 sm:h-14 sm:w-14">
              <GraduationCap className="h-6 w-6 text-[#F4B400] sm:h-7 sm:w-7" aria-hidden="true" />
            </span>
          </motion.div>

          <motion.div
            className="absolute top-1/2 left-[calc(50%+34px)] -translate-y-1/2 text-left sm:left-[calc(50%+44px)]"
            {...enter(0.5, 0)}
          >
            <p className="font-display text-[11.5px] font-bold leading-tight whitespace-nowrap text-[#231710] sm:text-[13px]">
              {copy.hubTitle}
            </p>
            <p className="mt-0.5 text-[10px] font-medium leading-tight whitespace-nowrap text-[#756153] sm:text-[11px]">
              {copy.hubSub}
            </p>
          </motion.div>
        </div>

        <FlowLines paths={divergePaths} delay={0.45} highlightIndex={0} />

        {/* Row 3 · Three pathways */}
        <ul className="grid grid-cols-3">
          {destinations.map(
            ({ key, Icon, title, sub, value, suffix, tile, iconColor }, i) => (
              <motion.li
                key={key}
                className="px-[3px] sm:px-1.5"
                {...enter(0.6 + 0.07 * i, 14)}
              >
                <div className="flex h-full flex-col gap-1.5 rounded-2xl border border-[#5C3A21]/10 bg-[#FFFDF9]/80 p-2 text-left sm:gap-2 sm:p-3">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] sm:h-8 sm:w-8 sm:rounded-xl ${tile}`}
                    >
                      <Icon className={`h-4 w-4 sm:h-[18px] sm:w-[18px] ${iconColor}`} aria-hidden="true" />
                    </span>
                    <span className="font-display text-lg font-extrabold leading-none tracking-[-0.02em] text-[#5C3A21] sm:text-2xl">
                      <CountUp value={value} suffix={suffix} />
                    </span>
                  </div>
                  <span className="min-w-0">
                    <span className="block font-display text-[10.5px] font-bold leading-tight text-[#231710] sm:text-[13px] lg:text-sm">
                      {title}
                    </span>
                    <span className="mt-0.5 hidden truncate text-[11px] font-medium leading-tight text-[#756153] tabular-nums sm:block">
                      {sub}
                    </span>
                  </span>
                </div>
              </motion.li>
            ),
          )}
        </ul>
      </div>
    </figure>
  );
}
