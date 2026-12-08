'use client';

import { useEffect, useState } from 'react';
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
  const [skyBackdropPng, setSkyBackdropPng] = useState<string | null>(null);

  useEffect(() => {
    setSkyBackdropPng(getStellarSkyBackdropPng());
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[690px] sm:h-[730px] lg:h-[750px] overflow-hidden"
      style={{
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
        {skyBackdropPng && (
          <img
            src={skyBackdropPng}
            alt=""
            decoding="sync"
            draggable={false}
            className="h-full w-full select-none object-cover object-top"
          />
        )}

        {/* Twinkling Ambient Sky Stars */}
        {!reduceMotion &&
          SKY_TWINKLE_STARS.map((star, idx) => (
            <span
              key={idx}
              className="stellar-star absolute rounded-full bg-[#FFFBEB] shadow-[0_0_6px_rgba(253, 230, 138,0.75)]"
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
              className="stellar-shooting-star absolute top-[72px] right-[10%] h-[1.5px] w-[78px] rounded-full opacity-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(254, 252, 232, 0.95) 0%, rgba(253, 230, 138, 0.48) 42%, transparent 100%)',
              }}
            />
            <div
              className="stellar-shooting-star absolute top-[185px] right-[26%] h-[1.2px] w-[58px] rounded-full opacity-0"
              style={{
                animationDelay: '4.4s',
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
