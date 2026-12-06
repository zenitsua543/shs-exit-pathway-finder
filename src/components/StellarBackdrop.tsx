import { useMemo } from 'react';
import { useReducedMotion } from 'motion/react';
import { getStellarSkyBackdropPng } from '../utils/heroBackdropPng';

export function StellarBackdrop() {
  const reduceMotion = useReducedMotion();
  const skyBackdropPng = useMemo(() => getStellarSkyBackdropPng(), []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        // Warm espresso-to-parchment fallback gradient underneath the cached 60fps PNG sky layer
        backgroundImage:
          'linear-gradient(180deg, #180E07 0px, #29170C 260px, #412614 640px, #684124 880px, rgba(223, 203, 176, 0.85) 1080px, rgba(245, 237, 224, 0) 1240px, rgba(245, 237, 224, 0) 100%)',
      }}
    >
      <div className="relative h-[1040px] w-full overflow-hidden">
        {skyBackdropPng && (
          <img
            src={skyBackdropPng}
            alt=""
            decoding="async"
            draggable={false}
            className="h-full w-full select-none object-cover object-top"
          />
        )}

        {/* Single subtle diagonal shooting star (Top-Right Sky) */}
        {!reduceMotion && (
          <div
            className="stellar-shooting-star absolute top-[74px] right-[10%] h-[1.5px] w-[72px] rounded-full opacity-0"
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
