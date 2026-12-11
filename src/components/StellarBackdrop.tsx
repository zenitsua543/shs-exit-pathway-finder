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
          backgroundColor: '#1C1008',
          backgroundImage: [
            'radial-gradient(62% 48% at 50% 34%, rgba(212, 138, 32, 0.28) 0%, rgba(154, 92, 22, 0.14) 44%, rgba(28, 16, 8, 0) 76%)',
            'radial-gradient(95% 58% at 50% 8%, rgba(16, 9, 4, 0.56) 0%, rgba(28, 16, 8, 0) 68%)',
            'linear-gradient(180deg, #160C06 0%, #26150B 34%, #3D2312 66%, rgba(92, 54, 28, 0.72) 86%, rgba(244, 236, 224, 0) 100%)',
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
            <radialGradient id="stellar-sky-core" cx="50%" cy="36%" r="54%">
              <stop offset="0%" stopColor="#F4B400" stopOpacity="0.16" />
              <stop offset="48%" stopColor="#B8741A" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#180E07" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="750" fill="url(#stellar-sky-core)" />
          <circle
            cx="600"
            cy="270"
            r="355"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="0.9"
            strokeOpacity="0.11"
          />
          <circle
            cx="600"
            cy="270"
            r="490"
            fill="none"
            stroke="#F4B400"
            strokeWidth="0.7"
            strokeDasharray="3 11"
            strokeOpacity="0.09"
          />
          <g fill="#FFFBEB">
            <circle cx="94" cy="96" r="1.2" opacity="0.48" />
            <circle cx="158" cy="214" r="1.5" opacity="0.38" />
            <circle cx="212" cy="72" r="1.1" opacity="0.45" />
            <circle cx="288" cy="158" r="1.6" opacity="0.52" />
            <circle cx="342" cy="284" r="1.1" opacity="0.34" />
            <circle cx="412" cy="112" r="1.3" opacity="0.46" />
            <circle cx="476" cy="54" r="1.0" opacity="0.36" />
            <circle cx="534" cy="144" r="1.5" opacity="0.42" />
            <circle cx="678" cy="64" r="1.2" opacity="0.44" />
            <circle cx="742" cy="136" r="1.6" opacity="0.5" />
            <circle cx="818" cy="84" r="1.1" opacity="0.42" />
            <circle cx="894" cy="188" r="1.4" opacity="0.48" />
            <circle cx="964" cy="108" r="1.2" opacity="0.38" />
            <circle cx="1048" cy="68" r="1.5" opacity="0.46" />
            <circle cx="1116" cy="166" r="1.2" opacity="0.4" />
            <circle cx="1142" cy="288" r="1.4" opacity="0.36" />
            <circle cx="68" cy="348" r="1.4" opacity="0.38" />
            <circle cx="192" cy="402" r="1.2" opacity="0.32" />
            <circle cx="298" cy="488" r="1.5" opacity="0.28" />
            <circle cx="888" cy="462" r="1.3" opacity="0.32" />
            <circle cx="1012" cy="396" r="1.5" opacity="0.38" />
            <circle cx="1096" cy="512" r="1.2" opacity="0.28" />
          </g>
          <g fill="#FDE68A">
            <circle cx="126" cy="146" r="1.9" opacity="0.56" />
            <circle cx="256" cy="236" r="1.4" opacity="0.44" />
            <circle cx="386" cy="196" r="1.7" opacity="0.48" />
            <circle cx="642" cy="176" r="1.8" opacity="0.45" />
            <circle cx="792" cy="238" r="1.5" opacity="0.46" />
            <circle cx="932" cy="282" r="1.9" opacity="0.54" />
            <circle cx="1064" cy="234" r="1.6" opacity="0.48" />
            <circle cx="148" cy="464" r="1.5" opacity="0.3" />
            <circle cx="968" cy="542" r="1.4" opacity="0.26" />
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
