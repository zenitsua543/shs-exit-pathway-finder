import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { SPRING } from '../utils/motion';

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
  const [spotlight, setSpotlight] = useState<{
    x: number;
    y: number;
    visible: boolean;
  }>({
    x: 50,
    y: 50,
    visible: false,
  });

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, visible: true });
  };

  const handlePointerLeave = () => {
    setSpotlight((prev) => ({ ...prev, visible: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        ...SPRING.smooth,
        delay: index < 9 ? index * 0.03 : 0,
        opacity: { duration: 0.22, delay: index < 9 ? index * 0.03 : 0 },
      }}
      whileHover={{ y: -2, transition: IOS_SPRING }}
      whileTap={{ scale: 0.985, transition: IOS_SPRING }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-[#E5D9C5] bg-[#FFFDF9] shadow-xs transform-gpu transition-colors duration-150 hover:border-[#D99B00] hover:bg-[#FFFBEB]/45 active:border-[#D99B00] ${className}`}
    >
      {/* Signature subtle light school-yellow top hairline */}
      <span
        aria-hidden="true"
        className="h-1 w-full shrink-0 bg-[#F4B400] opacity-85 transition-opacity group-hover:opacity-100"
      />

      {/* Warm MMDBCSI light-yellow specular pointer sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-150"
        style={{
          opacity: spotlight.visible ? 1 : 0,
          background: `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, rgba(244, 180, 0, 0.18), transparent 70%)`,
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
