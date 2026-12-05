import type { CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';

interface StarSpec {
  x: number;
  y: number;
  size: number;
  color: '#FFF4D6' | '#FFE27A';
  dur: number;
  delay: number;
  minOp: number;
  maxOp: number;
}

// Deterministic pseudo-random starfield (98 stars) avoiding heavy runtime RNG jitter
const STARFIELD: readonly StarSpec[] = Array.from({ length: 98 }, (_, i) => {
  const h1 = ((i * 73 + 19) * 37) % 1000;
  const h2 = ((i * 137 + 53) * 41) % 1000;
  const h3 = ((i * 211 + 89) * 29) % 1000;
  const x = 1.5 + (h1 / 1000) * 97;
  // Keep denser stars inside the upper cosmic sky, fading gradually toward horizon
  const y = 1.5 + (h2 / 1000) * 94;
  const size = i % 9 === 0 ? 2.8 : i % 3 === 0 ? 2 : 1.25;
  const color = i % 2 === 0 ? '#FFF4D6' : '#FFE27A';
  const dur = 2.4 + (h3 / 1000) * 3.6;
  const delay = (i * 0.63) % 5.4;
  const minOp = 0.2 + (i % 4) * 0.05;
  const maxOp = 0.72 + (i % 3) * 0.12;
  return { x, y, size, color, dur, delay, minOp, maxOp };
});

interface NebulaSpec {
  left: string;
  top: string;
  size: number;
  gradient: string;
  opacity: number;
  dur: number;
  delay: number;
  dx: string;
  dy: string;
}

// Soft multi-stop radial-gradient nebulae (zero CSS blur filters for 60fps mobile GPU)
const NEBULA_GLOWS: readonly NebulaSpec[] = [
  {
    left: '50%',
    top: '150px',
    size: 560,
    gradient:
      'radial-gradient(circle, rgba(242, 183, 5, 0.24) 0%, rgba(184, 116, 26, 0.11) 42%, transparent 72%)',
    opacity: 0.22,
    dur: 22,
    delay: 0,
    dx: '10px',
    dy: '-8px',
  },
  {
    left: '14%',
    top: '85px',
    size: 320,
    gradient:
      'radial-gradient(circle, rgba(255, 226, 122, 0.2) 0%, rgba(184, 116, 26, 0.08) 46%, transparent 72%)',
    opacity: 0.15,
    dur: 19,
    delay: 2,
    dx: '16px',
    dy: '12px',
  },
  {
    left: '84%',
    top: '110px',
    size: 310,
    gradient:
      'radial-gradient(circle, rgba(242, 183, 5, 0.22) 0%, rgba(184, 116, 26, 0.09) 48%, transparent 72%)',
    opacity: 0.17,
    dur: 25,
    delay: 4,
    dx: '-18px',
    dy: '10px',
  },
  {
    left: '24%',
    top: '440px',
    size: 290,
    gradient:
      'radial-gradient(circle, rgba(184, 116, 26, 0.24) 0%, rgba(90, 58, 28, 0.09) 50%, transparent 72%)',
    opacity: 0.14,
    dur: 27,
    delay: 1,
    dx: '12px',
    dy: '-14px',
  },
  {
    left: '79%',
    top: '410px',
    size: 270,
    gradient:
      'radial-gradient(circle, rgba(255, 226, 122, 0.18) 0%, rgba(184, 116, 26, 0.07) 48%, transparent 72%)',
    opacity: 0.13,
    dur: 20,
    delay: 3.5,
    dx: '-14px',
    dy: '-12px',
  },
];

export function StellarBackdrop() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        // Warm roasted espresso sky brightening around the emblem, transitioning smoothly into transparent so EditorialWarmBackdrop shines below
        backgroundImage: [
          'radial-gradient(920px 500px at 50% 250px, rgba(184, 116, 26, 0.28) 0%, rgba(90, 58, 28, 0.16) 46%, transparent 76%)',
          'linear-gradient(180deg, #1B1008 0px, #2A190D 260px, #422816 640px, #684124 880px, rgba(223, 203, 176, 0.85) 1080px, rgba(245, 237, 224, 0) 1240px, rgba(245, 237, 224, 0) 100%)',
        ].join(', '),
      }}
    >
      {/* Upper Cosmic Sky Region (top ~1060px fading gradually before cream showcase) */}
      <div
        className="relative h-[1060px] w-full overflow-hidden"
        style={{
          WebkitMaskImage:
            'linear-gradient(180deg, #000 0%, #000 78%, transparent 100%)',
          maskImage:
            'linear-gradient(180deg, #000 0%, #000 78%, transparent 100%)',
        }}
      >
        {/* Ultra-faint circular celestial latitude arcs (replacing the old square grid) */}
        <svg
          viewBox="0 0 1440 1060"
          preserveAspectRatio="xMidYMin slice"
          fill="none"
          className="absolute inset-0 h-full w-full opacity-[0.065]"
        >
          <circle cx="720" cy="240" r="320" stroke="#FFE27A" strokeWidth="1" strokeDasharray="3 9" />
          <circle cx="720" cy="240" r="480" stroke="#F2B705" strokeWidth="0.9" />
          <circle cx="720" cy="240" r="650" stroke="#B8741A" strokeWidth="0.8" strokeDasharray="6 14" />
        </svg>

        {/* Soft Asymmetric Nebula Glows */}
        {NEBULA_GLOWS.map((neb, idx) => (
          <div
            key={idx}
            className={reduceMotion ? 'absolute' : 'stellar-nebula absolute'}
            style={
              {
                left: neb.left,
                top: neb.top,
                width: neb.size,
                height: neb.size,
                marginLeft: -neb.size / 2,
                marginTop: -neb.size / 2,
                background: neb.gradient,
                opacity: neb.opacity,
                '--nebula-opacity': neb.opacity,
                '--nebula-dur': `${neb.dur}s`,
                '--nebula-delay': `${neb.delay}s`,
                '--nebula-dx': neb.dx,
                '--nebula-dy': neb.dy,
              } as CSSProperties
            }
          />
        ))}

        {/* Edge Mini-Constellations tucked quietly in outer sky margins */}
        <svg
          viewBox="0 0 1440 940"
          preserveAspectRatio="xMidYMin slice"
          fill="none"
          className="absolute inset-0 h-full w-full"
        >
          {/* Upper-left constellation */}
          <g opacity="0.34" stroke="#FFE27A" strokeWidth="0.8">
            <path d="M96 92 L148 66 L194 114 L154 156 Z" strokeDasharray="2 3" />
            <circle cx="96" cy="92" r="2.2" fill="#FFF4D6" stroke="none" />
            <circle cx="148" cy="66" r="2.6" fill="#FFE27A" stroke="none" />
            <circle cx="194" cy="114" r="2" fill="#FFF4D6" stroke="none" />
            <circle cx="154" cy="156" r="2.2" fill="#FFE27A" stroke="none" />
          </g>

          {/* Upper-right constellation */}
          <g opacity="0.32" stroke="#F2B705" strokeWidth="0.8">
            <path d="M1236 82 L1292 108 L1344 74 L1328 142" strokeDasharray="2 3" />
            <circle cx="1236" cy="82" r="2" fill="#FFF4D6" stroke="none" />
            <circle cx="1292" cy="108" r="2.5" fill="#FFE27A" stroke="none" />
            <circle cx="1344" cy="74" r="2.2" fill="#FFF4D6" stroke="none" />
            <circle cx="1328" cy="142" r="1.9" fill="#FFE27A" stroke="none" />
          </g>

          {/* Lower-right corner constellation */}
          <g opacity="0.26" stroke="#FFE27A" strokeWidth="0.8">
            <path d="M1210 560 L1272 528 L1338 564 L1302 616" strokeDasharray="2 3" />
            <circle cx="1210" cy="560" r="1.9" fill="#FFF4D6" stroke="none" />
            <circle cx="1272" cy="528" r="2.3" fill="#FFE27A" stroke="none" />
            <circle cx="1338" cy="564" r="2" fill="#FFF4D6" stroke="none" />
            <circle cx="1302" cy="616" r="2.1" fill="#FFE27A" stroke="none" />
          </g>
        </svg>

        {/* Twinkling Warm Starfield */}
        {STARFIELD.map((star, idx) => (
          <span
            key={idx}
            className={reduceMotion ? 'absolute rounded-full' : 'stellar-star absolute rounded-full'}
            style={
              {
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                backgroundColor: star.color,
                opacity: star.maxOp * 0.75,
                boxShadow:
                  star.size > 2.2
                    ? '0 0 6px rgba(255, 226, 122, 0.55)'
                    : undefined,
                '--twinkle-dur': `${star.dur}s`,
                '--twinkle-delay': `${star.delay}s`,
                '--star-min': star.minOp,
                '--star-max': star.maxOp,
              } as CSSProperties
            }
          />
        ))}

        {/* Occasional Diagonal Shooting Star (Top-Right Sky) */}
        {!reduceMotion && (
          <div
            className="stellar-shooting-star absolute top-[72px] right-[10%] h-[1.5px] w-[72px] rounded-full opacity-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(255, 244, 214, 0.95) 0%, rgba(255, 226, 122, 0.45) 42%, transparent 100%)',
            }}
          />
        )}
      </div>
    </div>
  );
}
