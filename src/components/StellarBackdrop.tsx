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
          backgroundImage:
            'linear-gradient(180deg, #180E07 0%, #29170C 34%, #412614 64%, rgba(104, 65, 36, 0.62) 84%, rgba(246, 238, 224, 0) 100%)',
        }}
      >
        <img
          src="/assets/hero-sky-backdrop.webp"
          alt=""
          width={960}
          height={547}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="h-full w-full select-none object-cover object-top"
        />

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
