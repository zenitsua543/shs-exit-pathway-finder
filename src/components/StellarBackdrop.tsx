import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const SKY_TWINKLE_STARS: ReadonlyArray<{
  top: string;
  left: string;
  size: number;
  delay: string;
  duration: string;
}> = [
  { top: '64px', left: '9%', size: 2.5, delay: '0s', duration: '3.8s' },
  { top: '122px', left: '19%', size: 2, delay: '1.1s', duration: '4.4s' },
  { top: '92px', left: '82%', size: 2.5, delay: '0.6s', duration: '3.6s' },
  { top: '176px', left: '91%', size: 2, delay: '2.2s', duration: '4.8s' },
  { top: '260px', left: '7%', size: 2.2, delay: '1.7s', duration: '4.2s' },
  { top: '310px', left: '88%', size: 2.4, delay: '0.4s', duration: '5.1s' },
  { top: '420px', left: '14%', size: 2, delay: '2.6s', duration: '4.5s' },
  { top: '468px', left: '84%', size: 1.8, delay: '1.4s', duration: '3.9s' },
  { top: '540px', left: '24%', size: 1.8, delay: '0.9s', duration: '4.7s' },
  { top: '575px', left: '74%', size: 1.8, delay: '2.1s', duration: '4.3s' },
];

export function StellarBackdrop() {
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const playState = isInView && !reduceMotion ? 'running' : 'paused';

  return (
    <div
      ref={rootRef}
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
          backgroundColor: '#100804',
          backgroundImage: [
            'radial-gradient(54% 42% at 50% 34%, rgba(124, 70, 24, 0.17) 0%, rgba(72, 39, 14, 0.09) 46%, rgba(16, 8, 4, 0) 76%)',
            'radial-gradient(46% 36% at 18% 22%, rgba(92, 50, 18, 0.14) 0%, rgba(16, 8, 4, 0) 72%)',
            'radial-gradient(44% 34% at 84% 26%, rgba(98, 54, 20, 0.13) 0%, rgba(16, 8, 4, 0) 72%)',
            'radial-gradient(100% 62% at 50% 4%, rgba(8, 4, 2, 0.62) 0%, rgba(16, 8, 4, 0) 68%)',
            'linear-gradient(180deg, #0D0603 0%, #160B06 28%, #241309 56%, rgba(56, 32, 16, 0.86) 78%, rgba(244, 236, 224, 0) 100%)',
          ].join(', '),
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 750"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
        >
          <defs>
            <radialGradient id="stellar-sky-core" cx="50%" cy="35%" r="48%">
              <stop offset="0%" stopColor="#B8741A" stopOpacity="0.09" />
              <stop offset="48%" stopColor="#6E3D14" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#0E0704" stopOpacity="0" />
            </radialGradient>
            <pattern id="sky-stipple-grain" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="4" r="0.6" fill="#FDE68A" opacity="0.035" />
              <circle cx="12" cy="11" r="0.55" fill="#FFFBEB" opacity="0.028" />
              <circle cx="8" cy="16" r="0.5" fill="#D4A359" opacity="0.03" />
            </pattern>
          </defs>

          <rect width="1200" height="750" fill="url(#stellar-sky-core)" />
          <rect width="1200" height="750" fill="url(#sky-stipple-grain)" />

          {/* Architectural Celestial Meridians & Astrolabe Coordinate Grid */}
          <g fill="none" stroke="#D9A85C">
            <line x1="600" y1="0" x2="600" y2="540" strokeWidth="0.6" strokeOpacity="0.06" />
            <line x1="120" y1="265" x2="1080" y2="265" strokeWidth="0.6" strokeOpacity="0.05" />
            <ellipse cx="600" cy="265" rx="540" ry="205" strokeWidth="0.65" strokeOpacity="0.065" />
            <ellipse cx="600" cy="265" rx="285" ry="380" strokeWidth="0.65" strokeOpacity="0.055" />
            <circle cx="600" cy="265" r="275" strokeWidth="0.7" strokeOpacity="0.09" />
            <circle
              cx="600"
              cy="265"
              r="360"
              strokeWidth="0.85"
              strokeDasharray="1.5 14"
              strokeOpacity="0.14"
            />
            <circle
              cx="600"
              cy="265"
              r="465"
              strokeWidth="0.7"
              strokeDasharray="3 10"
              strokeOpacity="0.09"
            />
            <circle cx="600" cy="265" r="575" strokeWidth="0.6" strokeOpacity="0.055" />
            {/* Flanking observatory arc sweeps */}
            <path d="M 40 430 Q 600 320 1160 430" strokeWidth="0.75" strokeOpacity="0.07" />
            <path d="M 80 120 Q 600 220 1120 120" strokeWidth="0.65" strokeOpacity="0.055" />
          </g>

          {/* Flanking Micro-Constellation Asterisms */}
          <g fill="none" stroke="#FDE68A" strokeWidth="0.6" strokeOpacity="0.11">
            <polyline points="118,162 174,118 238,144 276,204 206,232 174,118" />
            <polyline points="926,184 988,128 1054,158 1094,218 1018,242" />
            <polyline points="144,368 210,336 258,392" />
            <polyline points="942,356 1014,324 1068,378" />
          </g>

          {/* Subtle White & Pale-Gold Pinpoint Starfield */}
          <g fill="#FFFBEB">
            <circle cx="72" cy="74" r="1.1" opacity="0.38" />
            <circle cx="118" cy="162" r="1.4" opacity="0.46" />
            <circle cx="174" cy="118" r="1.6" opacity="0.52" />
            <circle cx="214" cy="58" r="1.0" opacity="0.34" />
            <circle cx="238" cy="144" r="1.3" opacity="0.44" />
            <circle cx="276" cy="204" r="1.4" opacity="0.4" />
            <circle cx="206" cy="232" r="1.1" opacity="0.34" />
            <circle cx="322" cy="88" r="1.2" opacity="0.38" />
            <circle cx="368" cy="252" r="1.0" opacity="0.3" />
            <circle cx="424" cy="64" r="1.2" opacity="0.36" />
            <circle cx="486" cy="138" r="0.9" opacity="0.3" />
            <circle cx="718" cy="68" r="1.1" opacity="0.35" />
            <circle cx="776" cy="126" r="1.3" opacity="0.38" />
            <circle cx="848" cy="78" r="1.0" opacity="0.32" />
            <circle cx="926" cy="184" r="1.4" opacity="0.45" />
            <circle cx="988" cy="128" r="1.6" opacity="0.5" />
            <circle cx="1054" cy="158" r="1.3" opacity="0.42" />
            <circle cx="1094" cy="218" r="1.4" opacity="0.44" />
            <circle cx="1018" cy="242" r="1.1" opacity="0.34" />
            <circle cx="1136" cy="96" r="1.2" opacity="0.38" />
            <circle cx="1152" cy="298" r="1.3" opacity="0.32" />
            <circle cx="64" cy="312" r="1.2" opacity="0.34" />
            <circle cx="144" cy="368" r="1.4" opacity="0.38" />
            <circle cx="210" cy="336" r="1.3" opacity="0.34" />
            <circle cx="258" cy="392" r="1.1" opacity="0.28" />
            <circle cx="942" cy="356" r="1.3" opacity="0.34" />
            <circle cx="1014" cy="324" r="1.5" opacity="0.4" />
            <circle cx="1068" cy="378" r="1.2" opacity="0.3" />
            <circle cx="182" cy="468" r="1.2" opacity="0.24" />
            <circle cx="1032" cy="474" r="1.2" opacity="0.24" />
          </g>

          {/* Delicate 4-Point Astrolabe Sparkle Markers */}
          <g fill="#FDE68A" opacity="0.58">
            <path d="M 174 111 L 175.4 116.6 L 181 118 L 175.4 119.4 L 174 125 L 172.6 119.4 L 167 118 L 172.6 116.6 Z" />
            <path d="M 988 121 L 989.4 126.6 L 995 128 L 989.4 129.4 L 988 135 L 986.6 129.4 L 981 128 L 986.6 126.6 Z" />
            <path d="M 1014 318 L 1015.2 322.8 L 1020 324 L 1015.2 325.2 L 1014 330 L 1012.8 325.2 L 1008 324 L 1012.8 322.8 Z" opacity="0.72" />
            <path d="M 144 362 L 145.2 366.8 L 150 368 L 145.2 369.2 L 144 374 L 142.8 369.2 L 138 368 L 142.8 366.8 Z" opacity="0.72" />
          </g>
        </svg>

        {/* Twinkling Ambient Sky Stars (paused automatically when scrolled off-screen) */}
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
