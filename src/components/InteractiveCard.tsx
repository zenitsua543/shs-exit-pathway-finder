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
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        ...SPRING.smooth,
        delay: index < 9 ? index * 0.035 : 0,
        opacity: { duration: 0.22, delay: index < 9 ? index * 0.035 : 0 },
      }}
      whileHover={{ y: -4, scale: 1.01, transition: IOS_SPRING }}
      whileTap={{ scale: 0.97, transition: IOS_SPRING }}
      className={`group relative overflow-hidden rounded-[24px] ios-card transform-gpu transition-shadow hover:border-[#D99B00]/50 hover:shadow-[0_16px_32px_-12px_rgba(92,58,33,0.16),0_0_0_1px_rgba(229,164,0,0.2)] ${className}`}
    >
      {/* Warm MMDBCSI gold specular pointer sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: spotlight.visible ? 1 : 0,
          background: `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, rgba(229, 164, 0, 0.13), transparent 70%)`,
        }}
      />

      {topRightAction && (
        <div className="absolute top-4 right-4 z-20">{topRightAction}</div>
      )}

      <button
        type="button"
        aria-label={ariaLabel}
        onClick={onClick}
        className="relative z-10 flex h-full w-full flex-col justify-between p-6 text-left focus-visible:rounded-[24px]"
      >
        {children}
      </button>
    </motion.div>
  );
}
