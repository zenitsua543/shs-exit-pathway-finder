'use client';

import { useRef } from 'react';
import { motion } from 'motion/react';
import { SPRING, cardScrollRevealProps } from '../utils/motion';

interface InteractiveCardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  index?: number;
  ariaLabel?: string;
  topRightAction?: React.ReactNode;
}

const IOS_SPRING = SPRING.snappy;

export function InteractiveCard({
  children,
  onClick,
  className = '',
  index = 0,
  ariaLabel,
  topRightAction,
}: InteractiveCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    const sheen = sheenRef.current;
    if (!el || !sheen) return;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    sheen.style.setProperty('--mx', `${x.toFixed(1)}%`);
    sheen.style.setProperty('--my', `${y.toFixed(1)}%`);
    sheen.style.opacity = '1';
  };

  const handlePointerLeave = () => {
    const sheen = sheenRef.current;
    if (sheen) {
      sheen.style.opacity = '0';
    }
  };

  return (
    <motion.div
      ref={cardRef}
      {...cardScrollRevealProps(index)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={{ y: -2, transition: IOS_SPRING }}
      whileTap={{ scale: 0.985, transition: IOS_SPRING }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-[#E5D9C5] bg-[#FFFDF9] shadow-xs transform-gpu transition-[border-color,background-color] duration-150 hover:border-[#D99B00] hover:bg-[#FFFBEB]/45 active:border-[#D99B00] ${className}`}
    >
      {/* Signature subtle light school-yellow top hairline */}
      <span
        aria-hidden="true"
        className="h-1 w-full shrink-0 bg-[#F4B400] opacity-85 transition-opacity group-hover:opacity-100"
      />

      {/* Warm MMDBCSI light-yellow specular pointer sheen (zero React re-render per move) */}
      <span
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-150"
        style={{
          opacity: 0,
          background:
            'radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(244, 180, 0, 0.18), transparent 70%)',
        }}
      />

      {topRightAction && (
        <div className="absolute top-4 right-4 z-20">{topRightAction}</div>
      )}

      <button
        type="button"
        aria-label={ariaLabel}
        onClick={onClick}
        className="relative z-10 flex h-full w-full flex-col justify-between p-5 sm:p-6 text-left focus-visible:rounded-[22px] cursor-pointer"
      >
        {children}
      </button>
    </motion.div>
  );
}
