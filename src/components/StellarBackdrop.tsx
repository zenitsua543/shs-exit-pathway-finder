import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const SKY_TWINKLE_STARS: ReadonlyArray<{
  top: string;
  left: string;
  size: number;
  delay: string;
  duration: string;
}> = [
  { top: '86px', left: '14%', size: 2.4, delay: '0s', duration: '4.1s' },
  { top: '142px', left: '84%', size: 2.4, delay: '1.1s', duration: '4.6s' },
  { top: '310px', left: '8%', size: 2.2, delay: '0.7s', duration: '4.9s' },
  { top: '348px', left: '91%', size: 2.2, delay: '2.0s', duration: '4.4s' },
];

type StarPt = readonly [number, number, number?];

const BACKDROP_CONSTELLATIONS: ReadonlyArray<ReadonlyArray<StarPt>> = [
  // Upper-left horizon asterism
  [
    [66, 98, 1.9],
    [122, 64, 2.5],
    [164, 118, 2.1],
    [224, 92, 2.4],
    [274, 146, 1.8],
  ],
  // Mid-left kite & tail constellation
  [
    [64, 242, 2.0],
    [118, 206, 2.4],
    [172, 248, 2.1],
    [132, 314, 2.5],
    [194, 344, 1.9],
    [252, 302, 2.1],
    [172, 248],
  ],
  // Lower-left delicate triangle
  [
    [104, 424, 1.9],
    [176, 396, 2.2],
    [228, 452, 1.8],
    [104, 424],
  ],
  // Upper-left-center (also visible within mobile 390px sky framing)
  [
    [412, 76, 2.0],
    [448, 46, 2.3],
    [486, 84, 1.8],
    [442, 112, 1.7],
  ],
  // Upper-right-center (also visible within mobile 390px sky framing)
  [
    [722, 62, 1.9],
    [766, 94, 2.4],
    [806, 54, 2.0],
  ],
  // Mid-right sweeping celestial constellation
  [
    [914, 168, 2.1],
    [972, 112, 2.6],
    [1038, 142, 2.2],
    [1092, 204, 2.4],
    [1018, 234, 1.9],
    [972, 112],
  ],
  // Lower-right trapezoid asterism
  [
    [944, 324, 2.0],
    [1018, 294, 2.5],
    [1080, 348, 2.1],
    [1010, 404, 1.9],
    [944, 324],
  ],
];

function svgCircleSubpath(cx: number, cy: number, r: number): string {
  const x0 = (cx - r).toFixed(1);
  const y0 = cy.toFixed(1);
  const rs = r.toFixed(2);
  const d = (r * 2).toFixed(2);
  return `M ${x0} ${y0} a ${rs} ${rs} 0 1 0 ${d} 0 a ${rs} ${rs} 0 1 0 -${d} 0`;
}

function buildBakedBackdropPaths(): {
  constellationLines: string;
  constellationNodes: string;
  fineStars: string;
  mediumStars: string;
  brightStars: string;
} {
  const lineSegs: string[] = [];
  const nodeSegs: string[] = [];
  const seenNodes = new Set<string>();

  for (const chain of BACKDROP_CONSTELLATIONS) {
    const polyPts: string[] = [];
    for (let i = 0; i < chain.length; i += 1) {
      const [x, y, radius] = chain[i];
      polyPts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
      if (radius !== undefined) {
        const key = `${x}:${y}`;
        if (!seenNodes.has(key)) {
          seenNodes.add(key);
          nodeSegs.push(svgCircleSubpath(x, y, radius));
        }
      }
    }
    lineSegs.push(polyPts.join(' '));
  }

  // Deterministic pseudo-random starry sky field (no runtime allocation/lag)
  const fineSegs: string[] = [];
  const medSegs: string[] = [];
  const brightSegs: string[] = [];
  let seed = 41927;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 185; i += 1) {
    const x = 14 + nextRand() * 1172;
    const y = 14 + nextRand() * 568;
    const tierRoll = nextRand();

    // Keep the immediate center behind HeroInfographic uncluttered so it stays readable
    const distFromCenter = Math.hypot((x - 600) * 0.86, y - 245);
    if (distFromCenter < 175 && nextRand() < 0.72) {
      continue;
    }

    if (tierRoll < 0.68) {
      fineSegs.push(svgCircleSubpath(x, y, 0.55 + nextRand() * 0.45));
    } else if (tierRoll < 0.93) {
      medSegs.push(svgCircleSubpath(x, y, 1.05 + nextRand() * 0.55));
    } else {
      const r = 1.65 + nextRand() * 0.55;
      brightSegs.push(svgCircleSubpath(x, y, r));
    }
  }

  return {
    constellationLines: lineSegs.join(' '),
    constellationNodes: nodeSegs.join(' '),
    fineStars: fineSegs.join(' '),
    mediumStars: medSegs.join(' '),
    brightStars: brightSegs.join(' '),
  };
}

const BAKED_STARFIELD = buildBakedBackdropPaths();

export function StellarBackdrop() {
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inViewport, setInViewport] = useState(true);
  const [docVisible, setDocVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState !== 'hidden',
  );

  useEffect(() => {
    const onVisChange = () => {
      setDocVisible(document.visibilityState !== 'hidden');
    };
    document.addEventListener('visibilitychange', onVisChange);

    const el = containerRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setInViewport(entry.isIntersecting);
          }
        },
        { threshold: 0.01 },
      );
      observer.observe(el);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      observer?.disconnect();
    };
  }, []);

  const playState = !reduceMotion && inViewport && docVisible ? 'running' : 'paused';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[690px] sm:h-[730px] lg:h-[750px] overflow-hidden"
      style={{
        contain: 'strict',
        maskImage:
          'linear-gradient(180deg, #000 0%, #000 58%, rgba(0, 0, 0, 0.72) 78%, rgba(0, 0, 0, 0.24) 91%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(180deg, #000 0%, #000 58%, rgba(0, 0, 0, 0.72) 78%, rgba(0, 0, 0, 0.24) 91%, transparent 100%)',
      }}
    >
      <div
        className="relative h-full w-full overflow-hidden"
        style={{
          backgroundColor: '#0E0704',
          backgroundImage: [
            'radial-gradient(52% 40% at 50% 34%, rgba(124, 70, 24, 0.14) 0%, rgba(68, 36, 12, 0.08) 46%, rgba(14, 7, 4, 0) 76%)',
            'radial-gradient(46% 36% at 16% 24%, rgba(88, 48, 18, 0.12) 0%, rgba(14, 7, 4, 0) 72%)',
            'radial-gradient(44% 34% at 84% 26%, rgba(92, 50, 18, 0.11) 0%, rgba(14, 7, 4, 0) 72%)',
            'radial-gradient(100% 62% at 50% 4%, rgba(7, 4, 2, 0.65) 0%, rgba(14, 7, 4, 0) 68%)',
            'linear-gradient(180deg, #0B0503 0%, #140A05 30%, #221208 58%, rgba(56, 32, 16, 0.84) 79%, rgba(244, 236, 224, 0) 100%)',
          ].join(', '),
        }}
      >
        {/* Atmospheric Aurora Lights (pre-feathered radial silk ribbons & vertical pillars, zero blur cost) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 750"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full select-none transform-gpu"
        >
          <defs>
            <radialGradient id="aurora-silk-emerald" cx="50%" cy="54%" r="50%">
              <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.22" />
              <stop offset="28%" stopColor="#34D399" stopOpacity="0.14" />
              <stop offset="58%" stopColor="#2DD4BF" stopOpacity="0.06" />
              <stop offset="84%" stopColor="#0F766E" stopOpacity="0.015" />
              <stop offset="100%" stopColor="#0E0704" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="aurora-silk-gold" cx="50%" cy="52%" r="50%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.18" />
              <stop offset="32%" stopColor="#F59E0B" stopOpacity="0.11" />
              <stop offset="64%" stopColor="#D97706" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#0E0704" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="aurora-silk-teal-rose" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.17" />
              <stop offset="36%" stopColor="#A7F3D0" stopOpacity="0.085" />
              <stop offset="68%" stopColor="#E11D48" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#0E0704" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="aurora-vertical-ray" cx="50%" cy="68%" r="50%">
              <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.17" />
              <stop offset="38%" stopColor="#FDE68A" stopOpacity="0.08" />
              <stop offset="72%" stopColor="#34D399" stopOpacity="0.025" />
              <stop offset="100%" stopColor="#0E0704" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g
            className={reduceMotion ? undefined : 'stellar-aurora'}
            style={{
              animationPlayState: playState,
              ['--aurora-opacity' as string]: '0.88',
              ['--aurora-dur' as string]: '22s',
            }}
          >
            {/* Sweeping western emerald-jade aurora fold */}
            <ellipse
              cx="230"
              cy="170"
              rx="370"
              ry="74"
              transform="rotate(-12 230 170)"
              fill="url(#aurora-silk-emerald)"
            />
            {/* Rising central crest veil */}
            <ellipse
              cx="560"
              cy="128"
              rx="340"
              ry="68"
              transform="rotate(7 560 128)"
              fill="url(#aurora-silk-teal-rose)"
            />
            {/* Vertical curtain ray plumes */}
            <ellipse
              cx="275"
              cy="125"
              rx="78"
              ry="145"
              transform="rotate(-9 275 125)"
              fill="url(#aurora-vertical-ray)"
            />
            <ellipse
              cx="885"
              cy="135"
              rx="86"
              ry="150"
              transform="rotate(8 885 135)"
              fill="url(#aurora-vertical-ray)"
            />
          </g>

          <g
            className={reduceMotion ? undefined : 'stellar-aurora'}
            style={{
              animationPlayState: playState,
              ['--aurora-opacity' as string]: '0.84',
              ['--aurora-dur' as string]: '28s',
              ['--aurora-delay' as string]: '-10s',
            }}
          >
            {/* Warm golden-amber horizon ribbon crossing softly behind the sky chart */}
            <ellipse
              cx="360"
              cy="205"
              rx="360"
              ry="68"
              transform="rotate(9 360 205)"
              fill="url(#aurora-silk-gold)"
            />
            {/* Sweeping eastern emerald-gold aurora wing */}
            <ellipse
              cx="940"
              cy="158"
              rx="380"
              ry="78"
              transform="rotate(-14 940 158)"
              fill="url(#aurora-silk-emerald)"
            />
            <ellipse
              cx="790"
              cy="210"
              rx="310"
              ry="62"
              transform="rotate(11 790 210)"
              fill="url(#aurora-silk-gold)"
            />
          </g>
        </svg>

        {/* Static GPU-cached starry sky & constellations (baked into minimal SVG paths for zero lag) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 750"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full select-none transform-gpu"
        >
          {/* Quiet Astrolabe Horizon Rings */}
          <g fill="none" stroke="#D9A85C">
            <circle cx="600" cy="265" r="285" strokeWidth="0.6" strokeOpacity="0.065" />
            <circle
              cx="600"
              cy="265"
              r="380"
              strokeWidth="0.7"
              strokeDasharray="1.5 16"
              strokeOpacity="0.09"
            />
            <circle cx="600" cy="265" r="510" strokeWidth="0.55" strokeOpacity="0.05" />
          </g>

          {/* Baked Multi-Tier Starfield */}
          <path d={BAKED_STARFIELD.fineStars} fill="#FFFBEB" opacity="0.34" />
          <path d={BAKED_STARFIELD.mediumStars} fill="#FFF8DF" opacity="0.56" />
          <path d={BAKED_STARFIELD.brightStars} fill="#FDE68A" opacity="0.74" />

          {/* Baked Sky Constellations (hairlines + glowing star nodes) */}
          <path
            d={BAKED_STARFIELD.constellationLines}
            fill="none"
            stroke="#FDE68A"
            strokeWidth="0.65"
            strokeOpacity="0.22"
          />
          <path d={BAKED_STARFIELD.constellationNodes} fill="#FFFDF7" opacity="0.82" />

          {/* Crisp 4-Point Sparkle Anchors */}
          <g fill="#FDE68A" opacity="0.62">
            <path d="M 122 57 L 123.3 62.7 L 129 64 L 123.3 65.3 L 122 71 L 120.7 65.3 L 115 64 L 120.7 62.7 Z" />
            <path d="M 972 105 L 973.4 110.6 L 979 112 L 973.4 113.4 L 972 119 L 970.6 113.4 L 965 112 L 970.6 110.6 Z" />
            <path d="M 1018 287 L 1019.2 292.8 L 1025 294 L 1019.2 295.2 L 1018 301 L 1016.8 295.2 L 1011 294 L 1016.8 292.8 Z" opacity="0.75" />
            <path d="M 448 40 L 449 45 L 454 46 L 449 47 L 448 52 L 447 47 L 442 46 L 447 45 Z" opacity="0.7" />
          </g>
        </svg>

        {/* Minimal Lightweight Twinkling Accents (paused automatically off-screen) */}
        {!reduceMotion &&
          SKY_TWINKLE_STARS.map((star, idx) => (
            <span
              key={idx}
              className="stellar-star absolute rounded-full bg-[#FFFBEB]"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
                animationDuration: star.duration,
                animationPlayState: playState,
              }}
            />
          ))}

        {/* Staggered Diagonal Shooting Stars (paused automatically off-screen) */}
        {!reduceMotion && (
          <>
            <div
              className="stellar-shooting-star absolute top-[72px] right-[10%] h-[1.5px] w-[78px] rounded-full opacity-0"
              style={{
                animationPlayState: playState,
                background:
                  'linear-gradient(90deg, rgba(254, 252, 232, 0.95) 0%, rgba(253, 230, 138, 0.48) 42%, transparent 100%)',
              }}
            />
            <div
              className="stellar-shooting-star absolute top-[185px] right-[26%] h-[1.2px] w-[58px] rounded-full opacity-0"
              style={{
                animationDelay: '4.4s',
                animationPlayState: playState,
                background:
                  'linear-gradient(90deg, rgba(254, 252, 232, 0.85) 0%, rgba(253, 230, 138, 0.38) 45%, transparent 100%)',
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
