import { useEffect, useRef, useState } from 'react';

/**
 * Rich parchment/linen paper texture layered with a non-cheap architectural
 * astrolabe lattice grid and staggered miniature academic/navigation icons.
 */
export function EditorialWarmBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const [heroActive, setHeroActive] = useState(true);

  useEffect(() => {
    const heroEl = document.getElementById('main-content');
    const el = ref.current;
    if (!heroEl || !el || typeof IntersectionObserver === 'undefined') return;
    const sentinel = heroEl.firstElementChild;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroActive(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-hero-active={heroActive ? 'true' : 'false'}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden"
      style={{
        contain: 'strict',
        transform: 'translateZ(0)',
        backgroundColor: '#F6EEE0',
        backgroundImage: [
          'radial-gradient(980px 580px at 14% 6%, rgba(244, 180, 0, 0.16), transparent 64%)',
          'radial-gradient(860px 540px at 88% 20%, rgba(184, 116, 26, 0.11), transparent 62%)',
          'radial-gradient(820px 560px at 80% 86%, rgba(244, 180, 0, 0.12), transparent 65%)',
          'radial-gradient(720px 500px at 8% 76%, rgba(138, 83, 0, 0.09), transparent 64%)',
          'linear-gradient(175deg, #FBF6EC 0%, #F3E8D5 48%, #F8F1E4 100%)',
        ].join(', '),
      }}
    >
      {/* Layer 1: Warm fine-paper edge vignette */}
      <div
        className="absolute inset-0 opacity-[0.3]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 45%, transparent 56%, rgba(138, 83, 0, 0.12) 100%)',
        }}
      />

      {/* Layer 2: Subtle woven linen micro-hatch */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: [
            'repeating-linear-gradient(45deg, rgba(138, 83, 0, 0.022) 0px, rgba(138, 83, 0, 0.022) 1px, transparent 1px, transparent 9px)',
            'repeating-linear-gradient(-45deg, rgba(184, 116, 26, 0.018) 0px, rgba(184, 116, 26, 0.018) 1px, transparent 1px, transparent 9px)',
          ].join(', '),
        }}
      />

      {/* Layer 3: Complex Architectural Astrolabe Lattice Grid + Embedded Staggered Micro-Icons */}
      <svg
        className="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* 360x360 multi-quadrant architectural tile so motifs vary organically */}
          <pattern
            id="shs-astrolabe-lattice"
            width="360"
            height="360"
            patternUnits="userSpaceOnUse"
          >
            {/* Primary 180px framing hairlines */}
            <path
              d="M 180 0 V 360 M 0 180 H 360 M 360 0 V 360 M 0 360 H 360"
              stroke="#7D4E00"
              strokeOpacity="0.095"
              strokeWidth="0.95"
              fill="none"
            />

            {/* Secondary inset chamfered diamond web */}
            <path
              d="M 90 0 L 180 90 L 90 180 L 0 90 Z M 270 0 L 360 90 L 270 180 L 180 90 Z M 90 180 L 180 270 L 90 360 L 0 270 Z M 270 180 L 360 270 L 270 360 L 180 270 Z"
              stroke="#B8741A"
              strokeOpacity="0.088"
              strokeWidth="0.8"
              strokeDasharray="3 5"
              fill="none"
            />

            {/* Subtle diagonal drafting hairlines */}
            <path
              d="M 0 0 L 360 360 M 360 0 L 0 360"
              stroke="#9A6212"
              strokeOpacity="0.06"
              strokeWidth="0.8"
              fill="none"
            />

            {/* Precision compass rings & crosshairs at major intersections */}
            {[
              [0, 0],
              [180, 0],
              [0, 180],
              [180, 180],
            ].map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy})`} stroke="#8A5300" fill="none">
                <circle cx="0" cy="0" r="18" strokeOpacity="0.085" strokeWidth="0.85" />
                <circle
                  cx="0"
                  cy="0"
                  r="27"
                  strokeOpacity="0.055"
                  strokeWidth="0.75"
                  strokeDasharray="2 4"
                />
                <path d="M -7 0 H 7 M 0 -7 V 7" strokeOpacity="0.12" strokeWidth="0.9" />
              </g>
            ))}

            {/* Quadrant 1 (90, 90): Delicate 4-Point Star Compass */}
            <g transform="translate(90, 90)" stroke="#8A5300" strokeOpacity="0.145" strokeWidth="1.05" fill="none">
              <circle cx="0" cy="0" r="15" strokeOpacity="0.08" strokeDasharray="2 3" />
              <path
                d="M 0 -9.5 Q 2.2 -2.2 9.5 0 Q 2.2 2.2 0 9.5 Q -2.2 2.2 -9.5 0 Q -2.2 -2.2 0 -9.5 Z"
                fill="#D99B00"
                fillOpacity="0.075"
              />
              <circle cx="22" cy="-14" r="1.4" fill="#B8741A" fillOpacity="0.16" stroke="none" />
            </g>

            {/* Quadrant 2 (270, 90): Open Study Book */}
            <g
              transform="translate(270, 90)"
              stroke="#8A5300"
              strokeOpacity="0.14"
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              <circle cx="0" cy="0" r="16" strokeOpacity="0.075" />
              <path
                d="M -9 -4.5 Q -4.5 -7 0 -3.5 Q 4.5 -7 9 -4.5 L 9 5.5 Q 4.5 3.5 0 6.5 Q -4.5 3.5 -9 5.5 Z"
                fill="#F4B400"
                fillOpacity="0.065"
              />
              <path d="M 0 -3.5 V 6.5" />
            </g>

            {/* Quadrant 3 (90, 270): Graduation Cap */}
            <g
              transform="translate(90, 270) rotate(-6)"
              stroke="#7D4E00"
              strokeOpacity="0.14"
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              <circle cx="0" cy="0" r="16" strokeOpacity="0.075" strokeDasharray="2 4" />
              <path
                d="M 0 -6 L 10.5 -1 L 0 4 L -10.5 -1 Z"
                fill="#F4B400"
                fillOpacity="0.07"
              />
              <path d="M -6 1.5 V 6 Q 0 9 6 6 V 1.5" />
              <path d="M 10.5 -1 V 5.5" />
            </g>

            {/* Quadrant 4 (270, 270): Tilted Orbit & Transit Route Dot */}
            <g
              transform="translate(270, 270)"
              stroke="#8A5300"
              strokeOpacity="0.14"
              strokeWidth="1.05"
              strokeLinecap="round"
              fill="none"
            >
              <ellipse cx="0" cy="0" rx="16" ry="6.5" transform="rotate(-28)" />
              <ellipse cx="0" cy="0" rx="16" ry="6.5" transform="rotate(28)" strokeOpacity="0.09" />
              <circle cx="0" cy="0" r="2.6" fill="#D99B00" fillOpacity="0.18" />
              <circle cx="-22" cy="14" r="1.4" fill="#8A5300" fillOpacity="0.16" stroke="none" />
            </g>

            {/* Fine intersection dot flecks */}
            <g fill="#9A6212" fillOpacity="0.14">
              <circle cx="180" cy="90" r="1.3" />
              <circle cx="90" cy="180" r="1.3" />
              <circle cx="270" cy="180" r="1.3" />
              <circle cx="180" cy="270" r="1.3" />
            </g>
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#shs-astrolabe-lattice)" />
      </svg>
    </div>
  );
}
