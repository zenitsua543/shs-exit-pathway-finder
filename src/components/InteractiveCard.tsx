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
      whileHover={{ y: -2.5, transition: IOS_SPRING }}
      whileTap={{ scale: 0.985, transition: IOS_SPRING }}
      className={`group relative flex flex-col overflow-hidden rounded-[22px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] shadow-[0_3px_0_#D8C8B4,0_12px_26px_-16px_rgba(35,23,16,0.16)] transform-gpu transition-[border-color,background-color,box-shadow] duration-150 hover:border-[#D99B00] hover:shadow-[0_4px_0_#D99B00,0_18px_32px_-16px_rgba(92,58,33,0.22)] active:border-[#231710] active:shadow-[0_0_0_3px_#F4B400] ${className}`}
    >
      {/* Signature subtle gold-bronze top hairline */}
      <span
        aria-hidden="true"
        className="h-1 w-full shrink-0 bg-gradient-to-r from-[#D99B00]/80 via-[#F4B400] to-[#B8741A]/75 opacity-85 transition-opacity group-hover:opacity-100"
      />

      {/* Warm MMDBCSI gold specular pointer sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-150"
        style={{
          opacity: spotlight.visible ? 1 : 0,
          background: `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, rgba(229, 164, 0, 0.14), transparent 70%)`,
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
