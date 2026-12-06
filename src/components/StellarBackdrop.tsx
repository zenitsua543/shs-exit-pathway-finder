import { useMemo } from 'react';
import { useReducedMotion } from 'motion/react';
import { getStellarSkyBackdropPng } from '../utils/heroBackdropPng';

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
  const skyBackdropPng = useMemo(() => getStellarSkyBackdropPng(), []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div
        className="relative h-[1420px] w-full overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(180deg, #180E07 0px, #24140A 260px, #371F11 520px, rgba(84, 51, 25, 0.84) 780px, rgba(138, 91, 48, 0.36) 1040px, rgba(214, 188, 150, 0.1) 1240px, rgba(246, 238, 224, 0) 1400px)',
        }}
      >
        {skyBackdropPng && (
          <img
            src={skyBackdropPng}
            alt=""
            decoding="async"
            draggable={false}
            className="h-full w-full select-none object-cover object-top"
          />
        )}

        {/* Twinkling Ambient Sky Stars */}
        {!reduceMotion &&
          SKY_TWINKLE_STARS.map((star, idx) => (
            <span
              key={idx}
              className="stellar-star absolute rounded-full bg-[#FFF4D6] shadow-[0_0_6px_rgba(255,226,122,0.75)]"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}

        {/* Staggered Diagonal Shooting Stars */}
        {!reduceMotion && (
          <>
            <div
              className="stellar-shooting-star absolute top-[78px] right-[10%] h-[1.5px] w-[78px] rounded-full opacity-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255, 244, 214, 0.95) 0%, rgba(255, 226, 122, 0.48) 42%, transparent 100%)',
              }}
            />
            <div
              className="stellar-shooting-star absolute top-[210px] right-[26%] h-[1.2px] w-[58px] rounded-full opacity-0"
              style={{
                animationDelay: '4.4s',
                background:
                  'linear-gradient(90deg, rgba(255, 244, 214, 0.85) 0%, rgba(255, 226, 122, 0.38) 45%, transparent 100%)',
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
