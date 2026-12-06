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
        // Smooth espresso night sky dissolving into the warm parchment background
        backgroundImage:
          'linear-gradient(180deg, #180E07 0px, #26160B 280px, #3A2213 560px, #58371E 780px, rgba(246, 238, 224, 0) 1040px)',
      }}
    >
      <div
        className="relative h-[1040px] w-full overflow-hidden"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, black 0%, black 580px, rgba(0, 0, 0, 0.45) 820px, transparent 1040px)',
          maskImage:
            'linear-gradient(to bottom, black 0%, black 580px, rgba(0, 0, 0, 0.45) 820px, transparent 1040px)',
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
